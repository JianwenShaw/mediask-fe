import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    authApi,
    type LoginParams,
    type RegisterParams,
    type RefreshTokenParams,
    type LogoutParams,
} from '../services/auth';

export const authKeys = {
    all: ['auth'] as const,
    currentUser: () => [...authKeys.all, 'me'] as const,
};

export const useCurrentUser = () => {
    const token = typeof window !== 'undefined' ? window.localStorage.getItem('token') : null;
    return useQuery({
        queryKey: authKeys.currentUser(),
        queryFn: () => authApi.getCurrentUser(),
        enabled: !!token,
    });
};

export const useLogin = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (params: LoginParams) => authApi.login(params),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: authKeys.currentUser() });
        },
    });
};

export const useRegister = () => {
    return useMutation({
        mutationFn: (params: RegisterParams) => authApi.register(params),
    });
};

export const useRefreshToken = () => {
    return useMutation({
        mutationFn: (params: RefreshTokenParams) => authApi.refreshToken(params),
    });
};

export const useLogout = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (params?: LogoutParams) => authApi.logout(params),
        onSuccess: () => {
            queryClient.removeQueries({ queryKey: authKeys.currentUser() });
        },
    });
};
