import type { AuthTokens } from './types';

const isRecord = (value: unknown): value is Record<string, unknown> => {
    return typeof value === 'object' && value !== null;
};

const readString = (obj: Record<string, unknown>, key: string): string | undefined => {
    const v = obj[key];
    return typeof v === 'string' && v.length > 0 ? v : undefined;
};

const readNumber = (obj: Record<string, unknown>, key: string): number | undefined => {
    const v = obj[key];
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    if (typeof v === 'string' && v.trim().length > 0) {
        const n = Number(v);
        return Number.isFinite(n) ? n : undefined;
    }
    return undefined;
};

/**
 * 尝试从后端 data 中提取 token（尽量兼容常见字段命名）
 *
 * 支持：
 * - accessToken / refreshToken / expiresAt / tokenType
 * - token（会被视作 accessToken）
 * - expiresIn（秒，会转换成 expiresAt）
 */
export const tryExtractAuthTokens = (data: unknown, nowMs: number = Date.now()): AuthTokens | null => {
    if (!isRecord(data)) return null;

    const accessToken = readString(data, 'accessToken') ?? readString(data, 'token');
    if (!accessToken) return null;

    const refreshToken = readString(data, 'refreshToken');
    const tokenType = readString(data, 'tokenType') ?? 'Bearer';

    const expiresAt = readNumber(data, 'expiresAt');
    const expiresIn = readNumber(data, 'expiresIn');
    const computedExpiresAt = typeof expiresIn === 'number' ? nowMs + expiresIn * 1000 : undefined;

    return {
        accessToken,
        refreshToken,
        tokenType,
        expiresAt: expiresAt ?? computedExpiresAt,
    };
};


