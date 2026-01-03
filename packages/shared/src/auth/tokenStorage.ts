import type { AuthTokens } from './types';

export interface TokenStorage {
    getTokens(): AuthTokens | null;
    setTokens(tokens: AuthTokens | null): void;
    clear(): void;
}

export interface WebStorageTokenKeys {
    accessTokenKey: string;
    refreshTokenKey: string;
    expiresAtKey: string;
    tokenTypeKey: string;
}

const defaultKeys: WebStorageTokenKeys = {
    accessTokenKey: 'accessToken',
    refreshTokenKey: 'refreshToken',
    expiresAtKey: 'accessTokenExpiresAt',
    tokenTypeKey: 'tokenType',
};

const readString = (storage: Storage, key: string): string | null => {
    try {
        return storage.getItem(key);
    } catch {
        return null;
    }
};

const writeString = (storage: Storage, key: string, value: string | null): void => {
    try {
        if (value === null) storage.removeItem(key);
        else storage.setItem(key, value);
    } catch {
        // ignore
    }
};

export const createWebStorageTokenStorage = (
    storage: Storage,
    keys: Partial<WebStorageTokenKeys> = {}
): TokenStorage => {
    const k = { ...defaultKeys, ...keys };

    const getTokens = (): AuthTokens | null => {
        const accessToken = readString(storage, k.accessTokenKey);
        if (!accessToken) return null;

        const refreshToken = readString(storage, k.refreshTokenKey) ?? undefined;
        const tokenType = readString(storage, k.tokenTypeKey) ?? undefined;
        const expiresAtRaw = readString(storage, k.expiresAtKey);
        const expiresAt = expiresAtRaw ? Number(expiresAtRaw) : undefined;

        return {
            accessToken,
            refreshToken,
            tokenType,
            expiresAt: Number.isFinite(expiresAt) ? expiresAt : undefined,
        };
    };

    const setTokens = (tokens: AuthTokens | null): void => {
        if (!tokens) {
            writeString(storage, k.accessTokenKey, null);
            writeString(storage, k.refreshTokenKey, null);
            writeString(storage, k.expiresAtKey, null);
            writeString(storage, k.tokenTypeKey, null);
            return;
        }

        writeString(storage, k.accessTokenKey, tokens.accessToken);
        writeString(storage, k.refreshTokenKey, tokens.refreshToken ?? null);
        writeString(storage, k.expiresAtKey, typeof tokens.expiresAt === 'number' ? String(tokens.expiresAt) : null);
        writeString(storage, k.tokenTypeKey, tokens.tokenType ?? null);
    };

    const clear = (): void => setTokens(null);

    return { getTokens, setTokens, clear };
};

export const createInMemoryTokenStorage = (initialTokens: AuthTokens | null = null): TokenStorage => {
    let current = initialTokens;
    return {
        getTokens: () => current,
        setTokens: (tokens) => {
            current = tokens;
        },
        clear: () => {
            current = null;
        },
    };
};


