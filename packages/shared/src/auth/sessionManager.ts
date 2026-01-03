import type { HttpClient } from '../http/client';
import type { User } from '../types';
import type { AuthTokens, SessionEvent, SessionSnapshot } from './types';
import type { TokenStorage } from './tokenStorage';

export interface AuthEndpoints {
    /**
     * 登录接口（默认：/v1/auth/login）
     */
    loginPath: string;
    /**
     * 当前用户接口（默认：/v1/users/me）
     */
    mePath: string;
    /**
     * 刷新 token（默认：/v1/auth/refresh）
     */
    refreshPath: string;
}

export interface LoginPayload {
    username: string;
    password: string;
}

export interface SessionManagerOptions<TUser = User> {
    httpClient: HttpClient;
    tokenStorage: TokenStorage;
    endpoints?: Partial<AuthEndpoints>;
    /**
     * 从 login 接口返回的 data 提取 tokens
     */
    parseTokens: (data: unknown) => AuthTokens | null;
    /**
     * 从 me 接口返回的 data 解析 user
     */
    parseUser: (data: unknown) => TUser | null;
    /**
     * refresh 接口 payload 构造（有些后端要求 refreshToken 放 body 或 header）
     */
    buildRefreshPayload?: (refreshToken: string) => unknown;
}

export interface SessionManager<TUser = User> {
    getSnapshot(): SessionSnapshot<TUser>;
    subscribe(listener: (event: SessionEvent<TUser>, snapshot: SessionSnapshot<TUser>) => void): () => void;
    getAccessToken(): string | null;
    setTokens(tokens: AuthTokens | null): void;
    setUser(user: TUser | null): void;
    clear(): void;
    /**
     * 登录：写入 token，并可选拉取当前用户
     */
    login(payload: LoginPayload, options?: { fetchMe?: boolean }): Promise<SessionSnapshot<TUser>>;
    /**
     * 拉取当前用户（需要已登录）
     */
    fetchMe(): Promise<TUser>;
    /**
     * 刷新 token（需要 refreshToken）
     */
    refresh(): Promise<AuthTokens>;
    /**
     * 401 处理（通常由 httpClient.onUnauthorized 调用）
     */
    handleUnauthorized(): void;
}

const defaultEndpoints: AuthEndpoints = {
    loginPath: '/v1/auth/login',
    mePath: '/v1/users/me',
    refreshPath: '/v1/auth/refresh',
};

export const createSessionManager = <TUser = User>(options: SessionManagerOptions<TUser>): SessionManager<TUser> => {
    const endpoints: AuthEndpoints = { ...defaultEndpoints, ...(options.endpoints ?? {}) };

    let snapshot: SessionSnapshot<TUser> = {
        tokens: options.tokenStorage.getTokens(),
        user: null,
    };

    const listeners = new Set<(event: SessionEvent<TUser>, next: SessionSnapshot<TUser>) => void>();

    const emit = (event: SessionEvent<TUser>, next: SessionSnapshot<TUser>): void => {
        listeners.forEach((listener) => listener(event, next));
    };

    const setTokens = (tokens: AuthTokens | null): void => {
        options.tokenStorage.setTokens(tokens);
        snapshot = { ...snapshot, tokens };
        emit({ type: 'tokensUpdated', tokens }, snapshot);
    };

    const setUser = (user: TUser | null): void => {
        snapshot = { ...snapshot, user };
        emit({ type: 'userUpdated', user }, snapshot);
    };

    const clear = (): void => {
        options.tokenStorage.clear();
        snapshot = { tokens: null, user: null };
        emit({ type: 'cleared' }, snapshot);
    };

    const getAccessToken = (): string | null => snapshot.tokens?.accessToken ?? null;

    const fetchMe = async (): Promise<TUser> => {
        const userData = await options.httpClient.get<unknown>(endpoints.mePath);
        const user = options.parseUser(userData);
        if (!user) {
            throw new Error('无法解析当前用户信息（me 接口返回不符合约定）');
        }
        setUser(user);
        return user;
    };

    const login = async (payload: LoginPayload, loginOptions?: { fetchMe?: boolean }): Promise<SessionSnapshot<TUser>> => {
        const data = await options.httpClient.post<unknown>(endpoints.loginPath, payload);
        const tokens = options.parseTokens(data);
        if (!tokens) {
            throw new Error('无法解析登录返回的 tokens（login 接口返回不符合约定）');
        }
        setTokens(tokens);

        if (loginOptions?.fetchMe) {
            await fetchMe();
        }
        return snapshot;
    };

    const refresh = async (): Promise<AuthTokens> => {
        const refreshToken = snapshot.tokens?.refreshToken;
        if (!refreshToken) {
            throw new Error('refreshToken 不存在，无法刷新会话');
        }
        const payload = options.buildRefreshPayload ? options.buildRefreshPayload(refreshToken) : { refreshToken };
        const data = await options.httpClient.post<unknown>(endpoints.refreshPath, payload);
        const nextTokens = options.parseTokens(data);
        if (!nextTokens) {
            throw new Error('无法解析刷新返回的 tokens（refresh 接口返回不符合约定）');
        }
        setTokens(nextTokens);
        return nextTokens;
    };

    const handleUnauthorized = (): void => {
        emit({ type: 'unauthorized' }, snapshot);
        clear();
    };

    const subscribe = (listener: (event: SessionEvent<TUser>, next: SessionSnapshot<TUser>) => void): (() => void) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
    };

    return {
        getSnapshot: () => snapshot,
        subscribe,
        getAccessToken,
        setTokens,
        setUser,
        clear,
        login,
        fetchMe,
        refresh,
        handleUnauthorized,
    };
};


