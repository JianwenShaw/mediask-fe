import { createHttpClient } from '@mediask/shared/http';
import type { ApiResponse } from '@mediask/shared/types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

// ============================================
// 类型定义 (与后端 API 对应)
// ============================================

/**
 * 健康检查响应
 */
export interface HealthCheckResponse {
    status: string;
    timestamp: number;
}

/**
 * MySQL 读取测试响应
 */
export interface MySqlTestResponse {
    success: boolean;
    message: string;
    data?: Record<string, unknown>;
}

/**
 * Redis 读取测试响应
 */
export interface RedisTestResponse {
    success: boolean;
    value?: string;
    message: string;
}

/**
 * 综合测试响应
 */
export interface AllTestResponse {
    mysql: MySqlTestResponse;
    redis: RedisTestResponse;
    api: HealthCheckResponse;
}

// ============================================
// Test API 服务
// ============================================

/**
 * 测试服务 API
 *
 * 支持功能:
 * - 健康检查
 * - MySQL 读写测试
 * - Redis 读写测试
 * - 综合测试
 */
export const testApi = {
    /**
     * 健康检查
     * GET /api/test/health
     */
    healthCheck: async (): Promise<ApiResponse<HealthCheckResponse>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<HealthCheckResponse>({
            url: '/api/test/health',
            method: 'GET',
        });
    },

    /**
     * MySQL 读取测试
     * GET /api/test/mysql
     */
    mysqlRead: async (): Promise<ApiResponse<MySqlTestResponse>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<MySqlTestResponse>({
            url: '/api/test/mysql',
            method: 'GET',
        });
    },

    /**
     * MySQL 写入测试
     * POST /api/test/mysql
     */
    mysqlWrite: async (message: string): Promise<ApiResponse<MySqlTestResponse>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<MySqlTestResponse>({
            url: '/api/test/mysql',
            method: 'POST',
            params: { message },
        });
    },

    /**
     * Redis 读取测试
     * GET /api/test/redis
     */
    redisRead: async (key: string): Promise<ApiResponse<RedisTestResponse>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<RedisTestResponse>({
            url: '/api/test/redis',
            method: 'GET',
            params: { key },
        });
    },

    /**
     * Redis 写入测试
     * POST /api/test/redis
     */
    redisWrite: async (key: string, value: string): Promise<ApiResponse<RedisTestResponse>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<RedisTestResponse>({
            url: '/api/test/redis',
            method: 'POST',
            params: { key, value },
        });
    },

    /**
     * 综合测试
     * GET /api/test/all
     */
    allTest: async (): Promise<ApiResponse<AllTestResponse>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<AllTestResponse>({
            url: '/api/test/all',
            method: 'GET',
        });
    },
};
