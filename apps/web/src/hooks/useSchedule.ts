import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    scheduleApi,
    type ScheduleListParams,
    type CreateScheduleParams,
    type AutoScheduleParams,
    type UpdateSlotsParams,
    type CloseScheduleParams,
    type DeleteScheduleParams,
    type BatchDeleteScheduleParams,
    type CreateScheduleTemplateParams,
    type UpdateScheduleTemplateParams,
    type GenerateScheduleFromTemplateParams,
} from '../services/schedule';

// ============================================
// Query Keys
// ============================================

export const scheduleKeys = {
    all: ['schedules'] as const,
    lists: () => [...scheduleKeys.all, 'list'] as const,
    list: (params: ScheduleListParams) => [...scheduleKeys.lists(), params] as const,
    details: () => [...scheduleKeys.all, 'detail'] as const,
    detail: (id: number) => [...scheduleKeys.details(), id] as const,
    doctor: (doctorId: number) => [...scheduleKeys.all, 'doctor', doctorId] as const,
    available: (params: { date: string; periodCode: number }) =>
        [...scheduleKeys.all, 'available', params] as const,
    templates: () => [...scheduleKeys.all, 'templates'] as const,
    templateDetail: (templateId: number) => [...scheduleKeys.templates(), 'detail', templateId] as const,
};

// ============================================
// Queries
// ============================================

/**
 * 获取排班列表
 * GET /api/v1/schedules
 */
export const useSchedules = (params: ScheduleListParams = {}) => {
    return useQuery({
        queryKey: scheduleKeys.list(params),
        queryFn: () => scheduleApi.list(params),
    });
};

/**
 * 获取排班详情
 * GET /api/v1/schedules/{scheduleId}
 */
export const useScheduleDetail = (scheduleId: number) => {
    return useQuery({
        queryKey: scheduleKeys.detail(scheduleId),
        queryFn: () => scheduleApi.getDetail(scheduleId),
        enabled: !!scheduleId,
    });
};

/**
 * 获取医生的排班列表
 * GET /api/v1/schedules/doctor/{doctorId}
 */
export const useDoctorSchedules = (
    doctorId: number,
    options?: { startDate?: string; endDate?: string }
) => {
    return useQuery({
        queryKey: scheduleKeys.doctor(doctorId),
        queryFn: () => scheduleApi.listByDoctor(doctorId, options),
        enabled: !!doctorId,
    });
};

/**
 * 获取可预约排班列表
 * GET /api/v1/schedules/available
 */
export const useAvailableSchedules = (params: { date: string; periodCode: number }) => {
    return useQuery({
        queryKey: scheduleKeys.available(params),
        queryFn: () => scheduleApi.getAvailable(params as any),
        enabled: !!params.date && !!params.periodCode,
    });
};

/**
 * 获取排班模板详情
 * GET /api/v1/schedule-templates/{templateId}
 */
export const useScheduleTemplateDetail = (templateId: number) => {
    return useQuery({
        queryKey: scheduleKeys.templateDetail(templateId),
        queryFn: () => scheduleApi.getTemplateDetail(templateId),
        enabled: !!templateId,
    });
};

// ============================================
// Mutations
// ============================================

/**
 * 创建排班
 * POST /api/v1/schedules
 */
export const useCreateSchedule = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (params: CreateScheduleParams) => scheduleApi.create(params),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: scheduleKeys.lists() });
        },
    });
};

/**
 * 自动排班
 * POST /api/v1/schedules/auto
 */
export const useAutoSchedule = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (params: AutoScheduleParams) => scheduleApi.autoCreate(params),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: scheduleKeys.lists() });
        },
    });
};

/**
 * 停诊
 * POST /api/v1/schedules/{scheduleId}/close
 */
export const useCloseSchedule = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, reason }: { id: number; reason?: string }) =>
            scheduleApi.close(id, { reason } as CloseScheduleParams),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: scheduleKeys.detail(variables.id) });
            queryClient.invalidateQueries({ queryKey: scheduleKeys.lists() });
        },
    });
};

/**
 * 开诊
 * POST /api/v1/schedules/{scheduleId}/open
 */
export const useOpenSchedule = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (scheduleId: number) => scheduleApi.open(scheduleId),
        onSuccess: (_, scheduleId) => {
            queryClient.invalidateQueries({ queryKey: scheduleKeys.detail(scheduleId) });
            queryClient.invalidateQueries({ queryKey: scheduleKeys.lists() });
        },
    });
};

/**
 * 调整号源数量
 * PUT /api/v1/schedules/{scheduleId}/slots
 */
export const useUpdateSlots = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, totalSlots }: { id: number; totalSlots: number }) =>
            scheduleApi.updateSlots(id, { totalSlots } as UpdateSlotsParams),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: scheduleKeys.detail(variables.id) });
            queryClient.invalidateQueries({ queryKey: scheduleKeys.lists() });
        },
    });
};

/**
 * 删除排班
 * DELETE /api/v1/schedules/{scheduleId}
 */
export const useDeleteSchedule = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, force }: { id: number; force?: boolean }) =>
            scheduleApi.delete(id, { force } as DeleteScheduleParams),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: scheduleKeys.lists() });
        },
    });
};

/**
 * 批量删除排班
 * DELETE /api/v1/schedules/batch
 */
export const useBatchDeleteSchedules = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (params: BatchDeleteScheduleParams) => scheduleApi.batchDelete(params),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: scheduleKeys.lists() });
        },
    });
};

/**
 * 根据模板生成排班
 * POST /api/v1/schedules/generate
 */
export const useGenerateScheduleFromTemplate = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (params: GenerateScheduleFromTemplateParams) =>
            scheduleApi.generateFromTemplate(params),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: scheduleKeys.lists() });
        },
    });
};

/**
 * 创建排班模板
 * POST /api/v1/schedule-templates
 */
export const useCreateScheduleTemplate = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (params: CreateScheduleTemplateParams) => scheduleApi.createTemplate(params),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: scheduleKeys.templates() });
        },
    });
};

/**
 * 更新排班模板
 * PUT /api/v1/schedule-templates/{templateId}
 */
export const useUpdateScheduleTemplate = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ templateId, params }: { templateId: number; params: UpdateScheduleTemplateParams }) =>
            scheduleApi.updateTemplate(templateId, params),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: scheduleKeys.templateDetail(variables.templateId) });
            queryClient.invalidateQueries({ queryKey: scheduleKeys.templates() });
        },
    });
};

/**
 * 发布排班模板
 * POST /api/v1/schedule-templates/{templateId}/publish
 */
export const usePublishScheduleTemplate = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (templateId: number) => scheduleApi.publishTemplate(templateId),
        onSuccess: (_, templateId) => {
            queryClient.invalidateQueries({ queryKey: scheduleKeys.templateDetail(templateId) });
            queryClient.invalidateQueries({ queryKey: scheduleKeys.templates() });
        },
    });
};
