import { createHttpClient } from '@mediask/shared/http';
import type { ApiResponse } from '@mediask/shared/types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export interface PermissionResponse {
    permissionId?: number;
    permissionCode?: string;
    permissionName?: string;
    description?: string;
}

export interface RoleResponse {
    roleId?: number;
    roleCode?: string;
    roleName?: string;
    description?: string;
    permissionCodes?: string[];
}

export interface UserRolesResponse {
    userId?: number;
    roleCodes?: string[];
}

export interface UpdateUserRolesRequest {
    roleCodes: string[];
}

export const authzApi = {
    listPermissions: async (): Promise<ApiResponse<PermissionResponse[]>> => {
        const httpClient = createHttpClient({ baseURL: API_BASE_URL });
        return httpClient.requestRaw<PermissionResponse[]>({
            url: '/v1/admin/authz/permissions',
            method: 'GET',
        });
    },

    listRoles: async (): Promise<ApiResponse<RoleResponse[]>> => {
        const httpClient = createHttpClient({ baseURL: API_BASE_URL });
        return httpClient.requestRaw<RoleResponse[]>({
            url: '/v1/admin/authz/roles',
            method: 'GET',
        });
    },

    getUserRoles: async (userId: number): Promise<ApiResponse<UserRolesResponse>> => {
        const httpClient = createHttpClient({ baseURL: API_BASE_URL });
        return httpClient.requestRaw<UserRolesResponse>({
            url: `/v1/admin/authz/users/${userId}/roles`,
            method: 'GET',
        });
    },

    updateUserRoles: async (userId: number, params: UpdateUserRolesRequest): Promise<ApiResponse<void>> => {
        const httpClient = createHttpClient({ baseURL: API_BASE_URL });
        return httpClient.requestRaw<void>({
            url: `/v1/admin/authz/users/${userId}/roles`,
            method: 'PUT',
            data: params,
        });
    },
};
