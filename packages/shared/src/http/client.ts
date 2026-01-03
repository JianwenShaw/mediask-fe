import axios from 'axios';
import type {
    AxiosError,
    AxiosInstance,
    AxiosHeaders,
    AxiosRequestConfig,
    AxiosResponse,
    InternalAxiosRequestConfig,
} from 'axios';
import { ApiError } from './apiError';
import { createIdempotencyKey } from './idempotency';
import { normalizeApiResponse } from './normalize';
import type { ApiResponse } from '../types';

export interface HttpClientOptions {
    baseURL?: string;
    timeoutMs?: number;
    /**
     * 获取 access token（默认尝试从 localStorage.token 读取）
     * - 通过注入可让 web/h5 自行决定 token 存储策略
     */
    getAccessToken?: () => string | null;
    /**
     * 401/未授权时回调（例如跳转登录、清理会话）
     */
    onUnauthorized?: (error: ApiError) => void;
    /**
     * 业务成功码（按文档默认 0）
     */
    successCode?: number;
    /**
     * 是否为写操作自动加 Idempotency-Key（默认 post/put/patch/delete）
     */
    shouldAttachIdempotencyKey?: (config: InternalAxiosRequestConfig) => boolean;
    /**
     * 生成幂等键（默认 randomUUID/fallbackUuid）
     */
    getIdempotencyKey?: () => string;
    /**
     * 额外 Axios 配置（headers 等）
     */
    axiosConfig?: AxiosRequestConfig;
}

export interface HttpClient {
    instance: AxiosInstance;
    requestRaw<T>(config: AxiosRequestConfig): Promise<ApiResponse<T>>;
    request<T>(config: AxiosRequestConfig): Promise<T>;
    get<T>(url: string, config?: AxiosRequestConfig): Promise<T>;
    post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
    put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
    patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
    delete<T>(url: string, config?: AxiosRequestConfig): Promise<T>;
}

const defaultGetAccessToken = (): string | null => {
    if (typeof window === 'undefined') return null;
    try {
        return window.localStorage.getItem('token');
    } catch {
        return null;
    }
};

const defaultShouldAttachIdempotencyKey = (config: InternalAxiosRequestConfig): boolean => {
    const method = (config.method ?? 'get').toLowerCase();
    return method === 'post' || method === 'put' || method === 'patch' || method === 'delete';
};

const getHttpStatusFromAxiosError = (error: AxiosError): number | undefined => {
    const status = error.response?.status;
    return typeof status === 'number' ? status : undefined;
};

const getMethodAndUrl = (config?: AxiosRequestConfig): { method?: string; url?: string } => {
    const method = typeof config?.method === 'string' ? config.method.toUpperCase() : undefined;
    const url = typeof config?.url === 'string' ? config.url : undefined;
    return { method, url };
};

const ensureHeaders = (config: InternalAxiosRequestConfig): AxiosHeaders | Record<string, unknown> => {
    if (!config.headers) {
        config.headers = new axios.AxiosHeaders();
    }
    // Axios v1: headers 可能是 AxiosHeaders 或普通对象
    return config.headers as unknown as AxiosHeaders | Record<string, unknown>;
};

const hasHeader = (headers: AxiosHeaders | Record<string, unknown>, key: string): boolean => {
    if (headers instanceof axios.AxiosHeaders) {
        return headers.has(key);
    }
    return Object.prototype.hasOwnProperty.call(headers, key);
};

const setHeader = (headers: AxiosHeaders | Record<string, unknown>, key: string, value: string): void => {
    if (headers instanceof axios.AxiosHeaders) {
        headers.set(key, value);
        return;
    }
    headers[key] = value;
};

export const createHttpClient = (options: HttpClientOptions = {}): HttpClient => {
    const {
        baseURL = '/api',
        timeoutMs = 10000,
        getAccessToken = defaultGetAccessToken,
        onUnauthorized,
        successCode = 0,
        shouldAttachIdempotencyKey = defaultShouldAttachIdempotencyKey,
        getIdempotencyKey = createIdempotencyKey,
        axiosConfig,
    } = options;

    const instance = axios.create({
        baseURL,
        timeout: timeoutMs,
        headers: {
            'Content-Type': 'application/json',
        },
        ...axiosConfig,
    });

    instance.interceptors.request.use(
        (config: InternalAxiosRequestConfig) => {
            const token = getAccessToken();
            if (token) {
                const headers = ensureHeaders(config);
                if (!hasHeader(headers, 'Authorization')) {
                    setHeader(headers, 'Authorization', `Bearer ${token}`);
                }
            }

            if (shouldAttachIdempotencyKey(config)) {
                const headers = ensureHeaders(config);
                if (!hasHeader(headers, 'Idempotency-Key')) {
                    setHeader(headers, 'Idempotency-Key', getIdempotencyKey());
                }
            }

            return config;
        },
        (error: unknown) => Promise.reject(error)
    );

    instance.interceptors.response.use(
        (response: AxiosResponse) => response,
        (error: AxiosError) => {
            // 让后续统一处理（requestRaw/request）去解析 error.response?.data
            return Promise.reject(error);
        }
    );

    const requestRaw = async <T>(config: AxiosRequestConfig): Promise<ApiResponse<T>> => {
        try {
            const response = await instance.request(config);
            const normalized = normalizeApiResponse<T>(response.data);
            if (!normalized) {
                const { method, url } = getMethodAndUrl(config);
                throw new ApiError('接口响应格式不符合约定', {
                    kind: 'unknown',
                    method,
                    url,
                    raw: response.data,
                });
            }
            return normalized;
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) {
                const httpStatus = getHttpStatusFromAxiosError(err);
                const { method, url } = getMethodAndUrl(err.config);
                const normalized = normalizeApiResponse<T>(err.response?.data);

                // 优先：后端已返回统一响应体（业务失败）
                if (normalized) {
                    const apiError = new ApiError(normalized.msg || '业务请求失败', {
                        kind: 'business',
                        code: normalized.code,
                        msg: normalized.msg,
                        traceId: normalized.traceId,
                        timestamp: normalized.timestamp,
                        httpStatus,
                        method,
                        url,
                        raw: err.response?.data,
                        cause: err,
                    });
                    if (normalized.code === 401 || httpStatus === 401) {
                        onUnauthorized?.(apiError);
                    }
                    throw apiError;
                }

                // 次优：HTTP/网络层错误
                const message = err.message || '网络请求错误';
                const apiError = new ApiError(message, {
                    kind: err.response ? 'http' : 'network',
                    httpStatus,
                    method,
                    url,
                    raw: err.response?.data,
                    cause: err,
                });
                if (httpStatus === 401) {
                    onUnauthorized?.(apiError);
                }
                throw apiError;
            }

            const { method, url } = getMethodAndUrl(config);
            throw new ApiError('未知错误', {
                kind: 'unknown',
                method,
                url,
                cause: err,
            });
        }
    };

    const request = async <T>(config: AxiosRequestConfig): Promise<T> => {
        const res = await requestRaw<T>(config);
        if (res.code !== successCode) {
            const { method, url } = getMethodAndUrl(config);
            const apiError = new ApiError(res.msg || '业务请求失败', {
                kind: 'business',
                code: res.code,
                msg: res.msg,
                traceId: res.traceId,
                timestamp: res.timestamp,
                method,
                url,
                raw: res,
            });
            if (res.code === 401) {
                onUnauthorized?.(apiError);
            }
            throw apiError;
        }
        return res.data;
    };

    const get = <T>(url: string, config?: AxiosRequestConfig): Promise<T> => request<T>({ ...config, url, method: 'GET' });
    const post = <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> => request<T>({ ...config, url, data, method: 'POST' });
    const put = <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> => request<T>({ ...config, url, data, method: 'PUT' });
    const patch = <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> => request<T>({ ...config, url, data, method: 'PATCH' });
    const del = <T>(url: string, config?: AxiosRequestConfig): Promise<T> => request<T>({ ...config, url, method: 'DELETE' });

    return {
        instance,
        requestRaw,
        request,
        get,
        post,
        put,
        patch,
        delete: del,
    };
};


