import { createHttpClient } from '@mediask/shared/http';
import type { ApiResponse } from '@mediask/shared/types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

/**
 * 登录请求参数
 * POST /api/v1/auth/login
 */
export interface LoginParams {
    account: string;
    password: string;
}

/**
 * 登录响应数据
 * POST /api/v1/auth/login
 */
export interface LoginResponseData {
    userId: number;
    username: string;
    userType: number;
    authorities: string[];
    tokenType: string;
    token: string;
    expireAt: number;
    expiresIn: number;
    refreshToken: string;
    refreshTokenId: string;
}

/**
 * 注册请求参数
 * POST /api/v1/auth/register
 */
export interface RegisterParams {
    username: string;
    password: string;
    phone: string;
    userType: number;
}

/**
 * 刷新 Token 请求参数
 * POST /api/v1/auth/refresh
 */
export interface RefreshTokenParams {
    refreshToken: string;
}

/**
 * 刷新 Token 响应数据
 */
export interface RefreshTokenResponseData {
    tokenType: string;
    token: string;
    expireAt: number;
    expiresIn: number;
    refreshToken: string;
    refreshTokenId: string;
}

/**
 * 登出请求参数
 * POST /api/v1/auth/logout
 */
export interface LogoutParams {
    refreshTokenId?: string;
}

/**
 * 当前用户响应数据
 * GET /api/v1/users/me
 */
export interface CurrentUserData {
    id: number;
    username: string;
    phone?: string;
    userType: number;
    realName?: string;
    gender?: number;
    birthDate?: string;
    avatarUrl?: string;
    createdAt?: string;
    updatedAt?: string;
}

/**
 * Auth API 服务
 */
export const authApi = {
    /**
     * 用户登录
     * POST /api/v1/auth/login
     */
    login: async (params: LoginParams): Promise<ApiResponse<LoginResponseData>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<LoginResponseData>({
            url: '/v1/auth/login',
            method: 'POST',
            data: params,
        });
    },

    /**
     * 用户注册
     * POST /api/v1/auth/register
     */
    register: async (params: RegisterParams): Promise<ApiResponse<LoginResponseData>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<LoginResponseData>({
            url: '/v1/auth/register',
            method: 'POST',
            data: params,
        });
    },

    /**
     * 刷新 Token
     * POST /api/v1/auth/refresh
     */
    refreshToken: async (params: RefreshTokenParams): Promise<ApiResponse<RefreshTokenResponseData>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<RefreshTokenResponseData>({
            url: '/v1/auth/refresh',
            method: 'POST',
            data: params,
        });
    },

    /**
     * 用户登出
     * POST /api/v1/auth/logout
     */
    logout: async (params: LogoutParams = {}): Promise<ApiResponse<{}>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
            getAccessToken: () => window.localStorage.getItem('token'),
        });
        return httpClient.requestRaw({
            url: '/v1/auth/logout',
            method: 'POST',
            data: params,
        });
    },

    /**
     * 获取当前用户信息
     * GET /api/v1/users/me
     */
    getCurrentUser: async (): Promise<ApiResponse<CurrentUserData>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
            getAccessToken: () => window.localStorage.getItem('token'),
        });
        return httpClient.requestRaw<CurrentUserData>({
            url: '/v1/users/me',
            method: 'GET',
        });
    },
};
