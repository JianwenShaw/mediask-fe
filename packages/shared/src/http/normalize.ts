import type { ApiResponse, LegacyApiResponse } from '../types';

const isRecord = (value: unknown): value is Record<string, unknown> => {
    return typeof value === 'object' && value !== null;
};

export interface NormalizedApiResponse<T = unknown> extends ApiResponse<T> {}

export const normalizeApiResponse = <T = unknown>(raw: unknown): NormalizedApiResponse<T> | null => {
    if (!isRecord(raw)) return null;

    // 优先按 R<T>（msg）
    if (typeof raw.code === 'number' && typeof raw.msg === 'string') {
        return {
            code: raw.code,
            msg: raw.msg,
            data: raw['data'] as T,
            traceId: typeof raw.traceId === 'string' ? raw.traceId : undefined,
            timestamp: typeof raw.timestamp === 'number' ? raw.timestamp : undefined,
        };
    }

    // 兼容 message 字段
    if (typeof raw.code === 'number' && typeof raw.message === 'string') {
        return {
            code: raw.code,
            msg: raw.message,
            data: raw['data'] as LegacyApiResponse<T>['data'],
            traceId: typeof raw.traceId === 'string' ? raw.traceId : undefined,
            timestamp: typeof raw.timestamp === 'number' ? raw.timestamp : undefined,
        };
    }

    return null;
};


