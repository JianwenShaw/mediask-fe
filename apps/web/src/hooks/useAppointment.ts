import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    appointmentApi,
    type CreateAppointmentParams,
    type CancelAppointmentParams,
} from '../services/appointment';

// ============================================
// Query Keys
// ============================================

export const appointmentKeys = {
    all: ['appointments'] as const,
    lists: () => [...appointmentKeys.all, 'list'] as const,
    myList: (params?: { startDate?: string; endDate?: string }) =>
        [...appointmentKeys.all, 'my', params] as const,
    unpaid: () => [...appointmentKeys.all, 'unpaid'] as const,
    details: () => [...appointmentKeys.all, 'detail'] as const,
    detail: (id: number) => [...appointmentKeys.details(), id] as const,
    availableSlots: (scheduleId: number) => [...appointmentKeys.all, 'slots', scheduleId] as const,
    doctorList: (doctorId: number) => [...appointmentKeys.all, 'doctor', doctorId] as const,
};

// ============================================
// Queries
// ============================================

/**
 * 获取我的预约列表
 * GET /api/v1/appointments/my
 */
export const useMyAppointments = (params?: { startDate?: string; endDate?: string }) => {
    return useQuery({
        queryKey: appointmentKeys.myList(params),
        queryFn: () => appointmentApi.getMyAppointments(params),
    });
};

/**
 * 获取待支付预约
 * GET /api/v1/appointments/my/unpaid
 */
export const useUnpaidAppointments = () => {
    return useQuery({
        queryKey: appointmentKeys.unpaid(),
        queryFn: () => appointmentApi.getUnpaidAppointments(),
    });
};

/**
 * 获取预约详情
 * GET /api/v1/appointments/{appointmentId}
 */
export const useAppointmentDetail = (appointmentId: number) => {
    return useQuery({
        queryKey: appointmentKeys.detail(appointmentId),
        queryFn: () => appointmentApi.getDetail(appointmentId),
        enabled: !!appointmentId,
    });
};

/**
 * 获取可预约时段
 * GET /api/v1/appointments/slots/available
 */
export const useAvailableSlots = (scheduleId: number) => {
    return useQuery({
        queryKey: appointmentKeys.availableSlots(scheduleId),
        queryFn: () => appointmentApi.getAvailableSlots({ scheduleId }),
        enabled: !!scheduleId,
    });
};

/**
 * 获取医生的预约列表（按日）
 * GET /api/v1/appointments/doctor/{doctorId}
 */
export const useDoctorAppointmentsByDate = (
    doctorId: number,
    params: { date: string }
) => {
    return useQuery({
        queryKey: [...appointmentKeys.doctorList(doctorId), { date: params.date }],
        queryFn: () => appointmentApi.getDoctorAppointmentsByDate(doctorId, params),
        enabled: !!doctorId && !!params.date,
    });
};

/**
 * 获取医生的预约列表（按日期范围）
 * GET /api/v1/appointments/doctor/{doctorId}/range
 */
export const useDoctorAppointmentsByRange = (
    doctorId: number,
    params: { startDate: string; endDate: string }
) => {
    return useQuery({
        queryKey: [
            ...appointmentKeys.doctorList(doctorId),
            { startDate: params.startDate, endDate: params.endDate },
        ],
        queryFn: () => appointmentApi.getDoctorAppointmentsByRange(doctorId, params),
        enabled: !!doctorId && !!params.startDate && !!params.endDate,
    });
};

// ============================================
// Mutations
// ============================================

/**
 * 创建预约
 * POST /api/v1/appointments
 */
export const useCreateAppointment = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (params: CreateAppointmentParams) => appointmentApi.create(params),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: appointmentKeys.lists() });
            queryClient.invalidateQueries({ queryKey: appointmentKeys.myList() });
        },
    });
};

/**
 * 取消预约
 * POST /api/v1/appointments/cancel
 */
export const useCancelAppointment = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (params: CancelAppointmentParams) => appointmentApi.cancel(params),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: appointmentKeys.lists() });
            queryClient.invalidateQueries({ queryKey: appointmentKeys.myList() });
        },
    });
};

/**
 * 支付预约
 * POST /api/v1/appointments/{appointmentId}/pay
 */
export const usePayAppointment = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (appointmentId: number) => appointmentApi.pay(appointmentId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: appointmentKeys.lists() });
            queryClient.invalidateQueries({ queryKey: appointmentKeys.myList() });
            queryClient.invalidateQueries({ queryKey: appointmentKeys.unpaid() });
        },
    });
};

/**
 * 标记已就诊
 * POST /api/v1/appointments/{appointmentId}/visited
 */
export const useMarkVisited = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (appointmentId: number) => appointmentApi.markVisited(appointmentId),
        onSuccess: (_, appointmentId) => {
            queryClient.invalidateQueries({ queryKey: appointmentKeys.detail(appointmentId) });
            queryClient.invalidateQueries({ queryKey: appointmentKeys.lists() });
        },
    });
};

/**
 * 标记爽约
 * POST /api/v1/appointments/{appointmentId}/absent
 */
export const useMarkAbsent = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (appointmentId: number) => appointmentApi.markAbsent(appointmentId),
        onSuccess: (_, appointmentId) => {
            queryClient.invalidateQueries({ queryKey: appointmentKeys.detail(appointmentId) });
            queryClient.invalidateQueries({ queryKey: appointmentKeys.lists() });
        },
    });
};
