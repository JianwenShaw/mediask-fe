import { createHttpClient } from '@mediask/shared/http';
import type { ApiResponse } from '@mediask/shared/types';
import type { PeriodCode } from './schedule';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

// ============================================
// 类型定义 (与后端 API 对应)
// ============================================

/** 预约状态码 */
export type AppointmentStatusCode = 1 | 2 | 3 | 4 | 5;
// 1=待支付, 2=已确认, 3=已就诊, 4=已取消, 5=爽约

/** 操作人类型 */
export type OperatorType = 1 | 2; // 1=患者, 2=管理员

/**
 * 创建预约请求
 * POST /api/v1/appointments
 */
export interface CreateAppointmentParams {
    scheduleId: number;
    apptDate: string; // YYYY-MM-DD
    timePeriodCode: PeriodCode; // 1=上午, 2=下午, 3=晚上
    apptTime: string; // HH:mm
    chiefComplaint?: string; // 主诉（AI生成）
}

/**
 * 取消预约请求
 * POST /api/v1/appointments/cancel
 */
export interface CancelAppointmentParams {
    appointmentId: number;
    reason?: string;
    operatorId?: number; // 管理员取消时使用
    operatorType: OperatorType;
}

/**
 * 可预约时段查询参数
 * GET /api/v1/appointments/slots/available
 */
export interface AvailableSlotsParams {
    scheduleId: number;
}

/**
 * 我的预约列表查询参数
 * GET /api/v1/appointments/my
 */
export interface MyAppointmentsParams {
    startDate?: string; // YYYY-MM-DD
    endDate?: string; // YYYY-MM-DD
}

/**
 * 医生查询预约列表参数（按日）
 * GET /api/v1/appointments/doctor/{doctorId}
 */
export interface DoctorAppointmentsByDateParams {
    date: string; // YYYY-MM-DD
}

/**
 * 医生查询预约列表参数（按范围）
 * GET /api/v1/appointments/doctor/{doctorId}/range
 */
export interface DoctorAppointmentsByRangeParams {
    startDate: string; // YYYY-MM-DD
    endDate: string; // YYYY-MM-DD
}

/**
 * 可预约时段响应
 */
export interface AvailableSlotResponse {
    slotId: number;
    scheduleId: number;
    time: string; // HH:mm
    available: boolean;
}

/**
 * 预约详情响应
 */
export interface AppointmentDetailResponse {
    id: number;
    apptNo: string;
    patientId: number;
    patientName: string;
    doctorId: number;
    doctorName: string;
    departmentId: number;
    departmentName: string;
    scheduleId: number;
    apptDate: string; // YYYY-MM-DD
    timePeriodDesc: string;
    apptTime: string; // HH:mm
    statusCode: AppointmentStatusCode;
    statusDesc: string;
    chiefComplaint?: string;
    apptFee: number;
    paidAt?: string; // ISO datetime
    visitedAt?: string; // ISO datetime
    createdAt: string; // ISO datetime
}

/**
 * 预约结果响应（简化版）
 */
export interface AppointmentResultResponse {
    appointmentId: number;
    apptNo: string;
    doctorId: number;
    doctorName: string;
    departmentName: string;
    apptDate: string; // YYYY-MM-DD
    timePeriodDesc: string;
    apptTime: string; // HH:mm
    status: string;
    apptFee: number;
    payDeadline?: string; // ISO datetime
}

// ============================================
// 预约状态常量
// ============================================

export const APPOINTMENT_STATUS: Record<
    AppointmentStatusCode,
    { label: string; color: string }
> = {
    1: { label: '待支付', color: 'orange' },
    2: { label: '已确认', color: 'blue' },
    3: { label: '已就诊', color: 'green' },
    4: { label: '已取消', color: 'default' },
    5: { label: '爽约', color: 'red' },
};

/**
 * 获取预约状态显示文本
 */
export const getAppointmentStatusLabel = (code: AppointmentStatusCode): string => {
    return APPOINTMENT_STATUS[code]?.label || '未知';
};

/**
 * 获取预约状态颜色
 */
export const getAppointmentStatusColor = (code: AppointmentStatusCode): string => {
    return APPOINTMENT_STATUS[code]?.color || 'default';
};

// ============================================
// Appointment API 服务
// ============================================

/**
 * 预约管理 API
 *
 * 支持功能:
 * - 预约 CRUD: 创建、查询、详情
 * - 预约操作: 取消、支付、标记已就诊、标记爽约
 * - 我的预约查询
 * - 医生预约查询
 * - 可预约时段查询
 */
export const appointmentApi = {
    /**
     * 创建预约
     * POST /api/v1/appointments
     */
    create: async (
        params: CreateAppointmentParams
    ): Promise<ApiResponse<AppointmentResultResponse>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<AppointmentResultResponse>({
            url: '/v1/appointments',
            method: 'POST',
            data: params,
        });
    },

    /**
     * 取消预约
     * POST /api/v1/appointments/cancel
     */
    cancel: async (params: CancelAppointmentParams): Promise<ApiResponse<void>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<void>({
            url: '/v1/appointments/cancel',
            method: 'POST',
            data: params,
        });
    },

    /**
     * 支付预约
     * POST /api/v1/appointments/{appointmentId}/pay
     */
    pay: async (appointmentId: number): Promise<ApiResponse<void>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<void>({
            url: `/v1/appointments/${appointmentId}/pay`,
            method: 'POST',
        });
    },

    /**
     * 标记已就诊
     * POST /api/v1/appointments/{appointmentId}/visited
     */
    markVisited: async (appointmentId: number): Promise<ApiResponse<void>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<void>({
            url: `/v1/appointments/${appointmentId}/visited`,
            method: 'POST',
        });
    },

    /**
     * 标记爽约
     * POST /api/v1/appointments/{appointmentId}/absent
     */
    markAbsent: async (appointmentId: number): Promise<ApiResponse<void>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<void>({
            url: `/v1/appointments/${appointmentId}/absent`,
            method: 'POST',
        });
    },

    /**
     * 我的预约列表
     * GET /api/v1/appointments/my
     */
    getMyAppointments: async (
        params?: MyAppointmentsParams
    ): Promise<ApiResponse<AppointmentDetailResponse[]>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<AppointmentDetailResponse[]>({
            url: '/v1/appointments/my',
            method: 'GET',
            params,
        });
    },

    /**
     * 待支付预约
     * GET /api/v1/appointments/my/unpaid
     */
    getUnpaidAppointments: async (): Promise<ApiResponse<AppointmentDetailResponse[]>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<AppointmentDetailResponse[]>({
            url: '/v1/appointments/my/unpaid',
            method: 'GET',
        });
    },

    /**
     * 预约详情
     * GET /api/v1/appointments/{appointmentId}
     */
    getDetail: async (
        appointmentId: number
    ): Promise<ApiResponse<AppointmentDetailResponse>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<AppointmentDetailResponse>({
            url: `/v1/appointments/${appointmentId}`,
            method: 'GET',
        });
    },

    /**
     * 可预约时段
     * GET /api/v1/appointments/slots/available
     */
    getAvailableSlots: async (
        params: AvailableSlotsParams
    ): Promise<ApiResponse<AvailableSlotResponse[]>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<AvailableSlotResponse[]>({
            url: '/v1/appointments/slots/available',
            method: 'GET',
            params,
        });
    },

    /**
     * 医生查询预约列表（按日）
     * GET /api/v1/appointments/doctor/{doctorId}
     */
    getDoctorAppointmentsByDate: async (
        doctorId: number,
        params: DoctorAppointmentsByDateParams
    ): Promise<ApiResponse<AppointmentDetailResponse[]>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<AppointmentDetailResponse[]>({
            url: `/v1/appointments/doctor/${doctorId}`,
            method: 'GET',
            params,
        });
    },

    /**
     * 医生查询预约列表（按日期范围）
     * GET /api/v1/appointments/doctor/{doctorId}/range
     */
    getDoctorAppointmentsByRange: async (
        doctorId: number,
        params: DoctorAppointmentsByRangeParams
    ): Promise<ApiResponse<AppointmentDetailResponse[]>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<AppointmentDetailResponse[]>({
            url: `/v1/appointments/doctor/${doctorId}/range`,
            method: 'GET',
            params,
        });
    },
};
