import { createHttpClient } from '@mediask/shared/http';
import type { ApiResponse } from '@mediask/shared/types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export type DoctorStatusCode = 0 | 1; // 0-停用 1-启用

export interface DoctorListParams {
    userId?: number;
    doctorCode?: string;
    hospitalId?: number;
    departmentId?: number;
    status?: DoctorStatusCode;
    keyword?: string;
    pageNum?: number;
    pageSize?: number;
}

export interface CreateDoctorParams {
    userId: number;
    hospitalId: number;
    departmentId: number;
    doctorCode: string;
    title?: string;
    specialty?: string;
    introduction?: string;
    consultationFee?: number;
    licenseNumber?: string;
    status?: DoctorStatusCode;
}

export interface UpdateDoctorParams {
    hospitalId?: number;
    departmentId?: number;
    doctorCode?: string;
    title?: string;
    specialty?: string;
    introduction?: string;
    consultationFee?: number;
    licenseNumber?: string;
    status?: DoctorStatusCode;
}

export interface DoctorResponse {
    doctorId: number;
    userId: number;
    username?: string;
    realName?: string;
    phone?: string;
    hospitalId?: number;
    hospitalName?: string;
    departmentId?: number;
    departmentName?: string;
    doctorCode?: string;
    title?: string;
    specialty?: string;
    introduction?: string;
    consultationFee?: number;
    licenseNumber?: string;
    status?: DoctorStatusCode;
    createdAt?: string;
    updatedAt?: string;
}

export interface DoctorPageResponse {
    total: number;
    pageNum: number;
    pageSize: number;
    list: DoctorResponse[];
}

export const doctorApi = {
    list: async (params: DoctorListParams = {}): Promise<ApiResponse<DoctorPageResponse>> => {
        const httpClient = createHttpClient({ baseURL: API_BASE_URL });
        return httpClient.requestRaw<DoctorPageResponse>({
            url: '/v1/doctors',
            method: 'GET',
            params,
        });
    },

    create: async (params: CreateDoctorParams): Promise<ApiResponse<DoctorResponse>> => {
        const httpClient = createHttpClient({ baseURL: API_BASE_URL });
        return httpClient.requestRaw<DoctorResponse>({
            url: '/v1/doctors',
            method: 'POST',
            data: params,
        });
    },

    getDetail: async (doctorId: number): Promise<ApiResponse<DoctorResponse>> => {
        const httpClient = createHttpClient({ baseURL: API_BASE_URL });
        return httpClient.requestRaw<DoctorResponse>({
            url: `/v1/doctors/${doctorId}`,
            method: 'GET',
        });
    },

    update: async (doctorId: number, params: UpdateDoctorParams): Promise<ApiResponse<DoctorResponse>> => {
        const httpClient = createHttpClient({ baseURL: API_BASE_URL });
        return httpClient.requestRaw<DoctorResponse>({
            url: `/v1/doctors/${doctorId}`,
            method: 'PUT',
            data: params,
        });
    },

    updateStatus: async (doctorId: number, status: DoctorStatusCode): Promise<ApiResponse<void>> => {
        const httpClient = createHttpClient({ baseURL: API_BASE_URL });
        return httpClient.requestRaw<void>({
            url: `/v1/doctors/${doctorId}/status`,
            method: 'PUT',
            params: { status },
        });
    },
};
