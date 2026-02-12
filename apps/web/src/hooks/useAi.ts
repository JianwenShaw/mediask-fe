import { useMutation, useQuery } from '@tanstack/react-query';
import {
    aiApi,
    type AiMetricsQueryParams,
    type SubmitAiReviewRequest,
} from '../services/ai';

export const aiKeys = {
    all: ['ai'] as const,
    metrics: () => [...aiKeys.all, 'metrics'] as const,
    overview: (params?: AiMetricsQueryParams) => [...aiKeys.metrics(), 'overview', params] as const,
    departments: (params?: AiMetricsQueryParams) => [...aiKeys.metrics(), 'departments', params] as const,
};

export const useAiMetricsOverview = (params?: AiMetricsQueryParams) => {
    return useQuery({
        queryKey: aiKeys.overview(params),
        queryFn: () => aiApi.getMetricsOverview(params),
    });
};

export const useAiMetricsDepartments = (params?: AiMetricsQueryParams) => {
    return useQuery({
        queryKey: aiKeys.departments(params),
        queryFn: () => aiApi.getMetricsDepartments(params),
    });
};

export const useSubmitAiReview = () => {
    return useMutation({
        mutationFn: (params: SubmitAiReviewRequest) => aiApi.submitReview(params),
    });
};
