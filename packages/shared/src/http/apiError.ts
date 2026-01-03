import type { AxiosError } from 'axios';

export type ApiErrorKind = 'business' | 'http' | 'network' | 'unknown';

export interface ApiErrorDetails {
    kind: ApiErrorKind;
    code?: number;
    msg?: string;
    traceId?: string;
    timestamp?: number;
    httpStatus?: number;
    url?: string;
    method?: string;
    raw?: unknown;
    cause?: unknown;
}

export class ApiError extends Error {
    public readonly kind: ApiErrorKind;
    public readonly code?: number;
    public readonly traceId?: string;
    public readonly timestamp?: number;
    public readonly httpStatus?: number;
    public readonly url?: string;
    public readonly method?: string;
    public readonly raw?: unknown;
    public readonly cause?: unknown;

    public constructor(message: string, details: ApiErrorDetails) {
        super(message);
        this.name = 'ApiError';
        this.kind = details.kind;
        this.code = details.code;
        this.traceId = details.traceId;
        this.timestamp = details.timestamp;
        this.httpStatus = details.httpStatus;
        this.url = details.url;
        this.method = details.method;
        this.raw = details.raw;
        this.cause = details.cause;
    }
}

export const isApiError = (error: unknown): error is ApiError => {
    return error instanceof ApiError;
};

export const isAxiosError = (error: unknown): error is AxiosError => {
    return typeof error === 'object' && error !== null && (error as AxiosError).isAxiosError === true;
};


