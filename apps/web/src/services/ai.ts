import { createHttpClient } from '@mediask/shared/http';
import type { ApiResponse } from '@mediask/shared/types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export interface AiMetricsQueryParams {
    date?: string; // YYYY-MM-DD
}

export type AiMetricsOverviewResponse = Record<string, unknown>;
export type AiDepartmentMetricsItem = Record<string, unknown>;

export interface SubmitAiReviewRequest {
    conversationId: number;
    reviewScore: number;
    adopted: boolean;
    reviewComment?: string;
}

export const aiApi = {
    submitReview: async (params: SubmitAiReviewRequest): Promise<ApiResponse<unknown>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<unknown>({
            url: '/v1/ai/reviews',
            method: 'POST',
            data: params,
        });
    },

    getMetricsOverview: async (
        params?: AiMetricsQueryParams
    ): Promise<ApiResponse<AiMetricsOverviewResponse>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<AiMetricsOverviewResponse>({
            url: '/v1/ai/metrics/overview',
            method: 'GET',
            params,
        });
    },

    getMetricsDepartments: async (
        params?: AiMetricsQueryParams
    ): Promise<ApiResponse<AiDepartmentMetricsItem[]>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<AiDepartmentMetricsItem[]>({
            url: '/v1/ai/metrics/departments',
            method: 'GET',
            params,
        });
    },
};
