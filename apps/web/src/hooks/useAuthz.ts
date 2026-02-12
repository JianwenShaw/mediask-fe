import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authzApi } from '../services/authz';

export const authzKeys = {
    all: ['authz'] as const,
    permissions: () => [...authzKeys.all, 'permissions'] as const,
    roles: () => [...authzKeys.all, 'roles'] as const,
    userRoles: (userId: number) => [...authzKeys.all, 'userRoles', userId] as const,
};

export const useAuthzPermissions = () => {
    return useQuery({
        queryKey: authzKeys.permissions(),
        queryFn: () => authzApi.listPermissions(),
    });
};

export const useAuthzRoles = () => {
    return useQuery({
        queryKey: authzKeys.roles(),
        queryFn: () => authzApi.listRoles(),
    });
};

export const useUserRoles = (userId?: number) => {
    return useQuery({
        queryKey: authzKeys.userRoles(Number(userId ?? 0)),
        queryFn: () => authzApi.getUserRoles(Number(userId)),
        enabled: !!userId,
    });
};

export const useUpdateUserRoles = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ userId, roleCodes }: { userId: number; roleCodes: string[] }) =>
            authzApi.updateUserRoles(userId, { roleCodes }),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: authzKeys.userRoles(variables.userId) });
        },
    });
};
