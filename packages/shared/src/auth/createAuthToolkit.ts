import { createHttpClient } from '../http/client';
import type { ApiError } from '../http/apiError';
import type { User } from '../types';
import { tryExtractAuthTokens } from './tokenCodec';
import type { SessionManagerOptions } from './sessionManager';
import { createSessionManager } from './sessionManager';
import { createWebStorageTokenStorage } from './tokenStorage';

export interface CreateAuthToolkitOptions<TUser = User> {
    /**
     * baseURL 默认 /api
     */
    baseURL?: string;
    /**
     * token 存储（默认 localStorage）
     */
    storage?: Storage;
    /**
     * endpoints 覆盖（login/me/refresh）
     */
    endpoints?: SessionManagerOptions<TUser>['endpoints'];
    /**
     * 自定义 user 解析（默认尝试按 User 结构直读）
     */
    parseUser: (data: unknown) => TUser | null;
    /**
     * 自定义 token 解析（默认 tryExtractAuthTokens）
     */
    parseTokens?: (data: unknown) => ReturnType<typeof tryExtractAuthTokens>;
    /**
     * 401 时外部处理（跳转登录等）
     */
    onUnauthorized?: (error: ApiError) => void;
}

const normalizeEndpointPath = (baseURL: string, path: string): string => {
    // 避免 baseURL='/api' + path='/api/v1/...' => '/api/api/v1/...'
    const normalizedBase = baseURL.endsWith('/') ? baseURL.slice(0, -1) : baseURL;
    const baseEndsWithApi = normalizedBase.endsWith('/api') || normalizedBase === '/api';
    if (baseEndsWithApi && path.startsWith('/api/')) {
        return path.slice('/api'.length);
    }
    return path;
};

/**
 * 一站式创建：httpClient + sessionManager（函数式工厂）
 *
 * - httpClient 会从 sessionManager 里读取 token 注入 Authorization
 * - 401 会触发 sessionManager.handleUnauthorized，并回调 onUnauthorized
 */
export const createAuthToolkit = <TUser = User>(options: CreateAuthToolkitOptions<TUser>) => {
    const storage = options.storage ?? window.localStorage;
    const tokenStorage = createWebStorageTokenStorage(storage, {
        // 兼容老项目可能用 token 作为 accessToken
        accessTokenKey: 'token',
    });

    // 先创建一个占位 getAccessToken，后面用 sessionManager 的方法覆盖
    let getAccessToken: () => string | null = () => tokenStorage.getTokens()?.accessToken ?? null;

    const baseURL = options.baseURL ?? '/api';

    const httpClient = createHttpClient({
        baseURL,
        getAccessToken: () => getAccessToken(),
        onUnauthorized: (error) => {
            sessionManager.handleUnauthorized();
            options.onUnauthorized?.(error);
        },
    });

    const normalizedEndpoints = options.endpoints
        ? {
            loginPath: options.endpoints.loginPath
                ? normalizeEndpointPath(baseURL, options.endpoints.loginPath)
                : undefined,
            mePath: options.endpoints.mePath ? normalizeEndpointPath(baseURL, options.endpoints.mePath) : undefined,
            refreshPath: options.endpoints.refreshPath
                ? normalizeEndpointPath(baseURL, options.endpoints.refreshPath)
                : undefined,
        }
        : undefined;

    const sessionManager = createSessionManager<TUser>({
        httpClient,
        tokenStorage,
        endpoints: normalizedEndpoints,
        parseTokens: options.parseTokens ?? ((data) => tryExtractAuthTokens(data)),
        parseUser: options.parseUser,
    });

    // 回填真正的 token 读取逻辑
    getAccessToken = () => sessionManager.getAccessToken();

    return { httpClient, sessionManager };
};


