import type { User } from '../types';

export interface AuthTokens {
    accessToken: string;
    refreshToken?: string;
    /**
     * 过期时间戳（ms）
     */
    expiresAt?: number;
    tokenType?: 'Bearer' | string;
}

export interface SessionSnapshot<TUser = User> {
    tokens: AuthTokens | null;
    user: TUser | null;
}

export type SessionEvent<TUser = User> =
    | { type: 'tokensUpdated'; tokens: AuthTokens | null }
    | { type: 'userUpdated'; user: TUser | null }
    | { type: 'cleared' }
    | { type: 'unauthorized' };


