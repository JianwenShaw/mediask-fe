import { createHttpClient } from '@mediask/shared/http';
import type { ApiResponse } from '@mediask/shared/types';
import { TimePeriod } from '@mediask/shared/constants';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

// ============================================
// 类型定义 (与后端 API 对应)
// ============================================

/** 时段编码 (后端使用数字 1=上午, 2=下午, 3=晚上) */
export type PeriodCode = 1 | 2 | 3;

/** 排班状态码 */
export type ScheduleStatusCode = 0 | 1 | 2 | 3;
// 0=停诊, 1=开放, 2=约满, 3=过期

/**
 * 创建排班请求
 * POST /api/v1/schedules
 */
export interface CreateScheduleParams {
    doctorId: number;
    date: string; // YYYY-MM-DD
    periodCode: PeriodCode;
    totalSlots: number;
    slotDurationMinutes: number; // 号源时长（分钟）
}

/**
 * 排班列表查询参数
 * GET /api/v1/schedules
 */
export interface ScheduleListParams {
    doctorId?: number;
    departmentId?: number; // 科室筛选
    startDate?: string; // YYYY-MM-DD
    endDate?: string; // YYYY-MM-DD
    status?: ScheduleStatusCode; // 状态筛选
    pageNum?: number; // 页码
    pageSize?: number; // 每页数量
}

/**
 * 自动排班请求
 * POST /api/v1/schedules/auto
 */
export interface AutoScheduleParams {
    doctorId?: number; // 可选，支持单个
    doctorIds?: number[]; // 批量
    startDate: string; // YYYY-MM-DD
    endDate: string; // YYYY-MM-DD
    strategyName: string; // 排班策略名称
    workDays: number[]; // 1=周一, 2=周二...7=周日
    timePeriodCodes: PeriodCode[];
    slotsPerPeriod: number;
    slotDurationMinutes: number;
    excludeHolidays?: boolean; // 是否排除节假日
}

/**
 * 调整号源请求
 * PUT /api/v1/schedules/{scheduleId}/slots
 */
export interface UpdateSlotsParams {
    totalSlots: number;
}

/**
 * 停诊请求
 * POST /api/v1/schedules/{scheduleId}/close
 */
export interface CloseScheduleParams {
    reason?: string; // 停诊原因（可选）
}

/**
 * 可预约排班查询参数
 * GET /api/v1/schedules/available
 */
export interface AvailableSchedulesParams {
    date: string; // YYYY-MM-DD (required)
    periodCode: PeriodCode;
}

/**
 * 删除排班参数
 * DELETE /api/v1/schedules/{scheduleId}
 */
export interface DeleteScheduleParams {
    force?: boolean; // 是否强制删除（取消关联预约）
}

/**
 * 批量删除排班参数
 * DELETE /api/v1/schedules/batch
 */
export interface BatchDeleteScheduleParams {
    doctorId: number;
    startDate: string; // YYYY-MM-DD
    endDate: string; // YYYY-MM-DD
    force?: boolean;
}

/**
 * 排班详情响应（完整结构）
 */
export interface ScheduleDetailResponse {
    id: number;
    doctorId: number;
    doctorName: string;
    scheduleDate: string; // YYYY-MM-DD
    timePeriodDesc: string; // 时段描述
    totalSlots: number;
    availableSlots: number;
    statusCode: ScheduleStatusCode;
    statusDesc: string; // 状态描述
    slotDurationMinutes: number; // 号源时长（分钟）
}

/**
 * 排班基础信息
 */
export interface ScheduleBase {
    id: number;
    doctorId: number;
    doctorName?: string;
    scheduleDate: string; // YYYY-MM-DD
    periodCode: PeriodCode;
    periodDesc?: string;
    totalSlots: number;
    availableSlots: number;
    statusCode: ScheduleStatusCode;
    statusDesc?: string;
    slotDurationMinutes?: number;
    createdAt?: string;
    updatedAt?: string;
}

/**
 * 分页响应包装
 */
export interface SchedulePageResponse {
    total: number;
    pageNum: number;
    pageSize: number;
    list: ScheduleDetailResponse[];
}

/**
 * 排班列表响应
 */
export interface ScheduleListResponse {
    list: ScheduleBase[];
    total: number;
}

/**
 * 批量删除响应
 */
export interface BatchDeleteResponse {
    deletedCount: number;
}

/**
 * 排班模板规则
 */
export interface ScheduleTemplateRuleRequest {
    weekDay: number; // 1-7
    periodCode: PeriodCode;
    startTime: string; // HH:mm
    endTime: string; // HH:mm
    slotCapacity: number;
    fee: number;
}

/**
 * 创建排班模板请求
 * POST /api/v1/schedule-templates
 */
export interface CreateScheduleTemplateParams {
    doctorId: number;
    templateName: string;
    effectiveStartDate: string; // YYYY-MM-DD
    effectiveEndDate: string; // YYYY-MM-DD
    cancelDeadlineMinutes: number;
    defaultFee: number;
    rules: ScheduleTemplateRuleRequest[];
}

/**
 * 更新排班模板请求
 * PUT /api/v1/schedule-templates/{templateId}
 */
export interface UpdateScheduleTemplateParams {
    templateName: string;
    effectiveStartDate: string; // YYYY-MM-DD
    effectiveEndDate: string; // YYYY-MM-DD
    cancelDeadlineMinutes: number;
    defaultFee: number;
    status?: number;
    rules: ScheduleTemplateRuleRequest[];
}

/**
 * 根据模板生成排班请求
 * POST /api/v1/schedules/generate
 */
export interface GenerateScheduleFromTemplateParams {
    templateId: number;
    startDate: string; // YYYY-MM-DD
    endDate: string; // YYYY-MM-DD
}

/**
 * 排班模板详情（后端文档未给出完整响应结构，先做宽松兼容）
 */
export type ScheduleTemplateDetail = Record<string, unknown>;

// ============================================
// 时段转换工具
// ============================================

/**
 * PeriodCode 转换为 TimePeriod 枚举
 * 后端: 1=上午, 2=下午, 3=晚上 -> 前端: MORNING, AFTERNOON, NIGHT
 */
export const periodCodeToTimePeriod: Record<PeriodCode, TimePeriod> = {
    1: TimePeriod.MORNING,
    2: TimePeriod.AFTERNOON,
    3: TimePeriod.NIGHT,
};

/**
 * TimePeriod 枚举转换为 PeriodCode
 * 前端: MORNING, AFTERNOON, NIGHT -> 后端: 1, 2, 3
 */
export const timePeriodToPeriodCode: Record<TimePeriod, PeriodCode> = {
    [TimePeriod.MORNING]: 1,
    [TimePeriod.AFTERNOON]: 2,
    [TimePeriod.NIGHT]: 3,
};

/**
 * 获取时段显示文本
 */
export const getPeriodLabel = (code: PeriodCode): string => {
    const labels: Record<PeriodCode, string> = {
        1: '上午',
        2: '下午',
        3: '晚上',
    };
    return labels[code] || '未知';
};

/**
 * 获取排班状态显示文本
 */
export const getScheduleStatusLabel = (code: ScheduleStatusCode): string => {
    const labels: Record<ScheduleStatusCode, string> = {
        0: '停诊',
        1: '开放',
        2: '约满',
        3: '过期',
    };
    return labels[code] || '未知';
};

/**
 * 获取排班状态颜色
 */
export const getScheduleStatusColor = (code: ScheduleStatusCode): string => {
    const colors: Record<ScheduleStatusCode, string> = {
        0: 'default', // 停诊 - 灰色
        1: 'blue', // 开放 - 蓝色
        2: 'orange', // 约满 - 橙色
        3: 'red', // 过期 - 红色
    };
    return colors[code] || 'default';
};

// ============================================
// Schedule API 服务
// ============================================

/**
 * 排班管理 API
 *
 * 支持功能:
 * - 排班 CRUD: 创建、查询、详情、删除、批量删除
 * - 排班操作: 停诊、开诊、调整号源
 * - 自动排班
 * - 可预约排班查询
 */
export const scheduleApi = {
    /**
     * 创建排班
     * POST /api/v1/schedules
     */
    create: async (params: CreateScheduleParams): Promise<ApiResponse<ScheduleDetailResponse>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<ScheduleDetailResponse>({
            url: '/v1/schedules',
            method: 'POST',
            data: params,
        });
    },

    /**
     * 分页查询排班列表
     * GET /api/v1/schedules
     */
    list: async (params: ScheduleListParams = {}): Promise<ApiResponse<SchedulePageResponse>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<SchedulePageResponse>({
            url: '/v1/schedules',
            method: 'GET',
            params,
        });
    },

    /**
     * 查询排班详情
     * GET /api/v1/schedules/{scheduleId}
     */
    getDetail: async (scheduleId: number): Promise<ApiResponse<ScheduleDetailResponse>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<ScheduleDetailResponse>({
            url: `/v1/schedules/${scheduleId}`,
            method: 'GET',
        });
    },

    /**
     * 查询指定医生的排班列表
     * GET /api/v1/schedules/doctor/{doctorId}
     */
    listByDoctor: async (
        doctorId: number,
        options?: { startDate?: string; endDate?: string }
    ): Promise<ApiResponse<ScheduleBase[]>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<ScheduleBase[]>({
            url: `/v1/schedules/doctor/${doctorId}`,
            method: 'GET',
            params: options,
        });
    },

    /**
     * 自动排班 (批量创建)
     * POST /api/v1/schedules/auto
     */
    autoCreate: async (params: AutoScheduleParams): Promise<ApiResponse<{ createdCount: number }>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw({
            url: '/v1/schedules/auto',
            method: 'POST',
            data: params,
        });
    },

    /**
     * 停诊
     * POST /api/v1/schedules/{scheduleId}/close
     */
    close: async (scheduleId: number, params?: CloseScheduleParams): Promise<ApiResponse<void>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<void>({
            url: `/v1/schedules/${scheduleId}/close`,
            method: 'POST',
            params,
        });
    },

    /**
     * 开诊
     * POST /api/v1/schedules/{scheduleId}/open
     */
    open: async (scheduleId: number): Promise<ApiResponse<void>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<void>({
            url: `/v1/schedules/${scheduleId}/open`,
            method: 'POST',
        });
    },

    /**
     * 调整号源数量
     * PUT /api/v1/schedules/{scheduleId}/slots
     */
    updateSlots: async (scheduleId: number, params: UpdateSlotsParams): Promise<ApiResponse<void>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<void>({
            url: `/v1/schedules/${scheduleId}/slots`,
            method: 'PUT',
            params,
        });
    },

    /**
     * 查询可预约排班列表
     * GET /api/v1/schedules/available
     */
    getAvailable: async (params: AvailableSchedulesParams): Promise<ApiResponse<ScheduleBase[]>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<ScheduleBase[]>({
            url: '/v1/schedules/available',
            method: 'GET',
            params,
        });
    },

    /**
     * 删除排班
     * DELETE /api/v1/schedules/{scheduleId}
     */
    delete: async (
        scheduleId: number,
        params?: DeleteScheduleParams
    ): Promise<ApiResponse<void>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<void>({
            url: `/v1/schedules/${scheduleId}`,
            method: 'DELETE',
            params,
        });
    },

    /**
     * 批量删除排班
     * DELETE /api/v1/schedules/batch
     */
    batchDelete: async (params: BatchDeleteScheduleParams): Promise<ApiResponse<BatchDeleteResponse>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<BatchDeleteResponse>({
            url: '/v1/schedules/batch',
            method: 'DELETE',
            params,
        });
    },

    /**
     * 根据模板生成排班
     * POST /api/v1/schedules/generate
     */
    generateFromTemplate: async (
        params: GenerateScheduleFromTemplateParams
    ): Promise<ApiResponse<void>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<void>({
            url: '/v1/schedules/generate',
            method: 'POST',
            data: params,
        });
    },

    /**
     * 创建排班模板
     * POST /api/v1/schedule-templates
     */
    createTemplate: async (
        params: CreateScheduleTemplateParams
    ): Promise<ApiResponse<ScheduleTemplateDetail>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<ScheduleTemplateDetail>({
            url: '/v1/schedule-templates',
            method: 'POST',
            data: params,
        });
    },

    /**
     * 查询排班模板详情
     * GET /api/v1/schedule-templates/{templateId}
     */
    getTemplateDetail: async (
        templateId: number
    ): Promise<ApiResponse<ScheduleTemplateDetail>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<ScheduleTemplateDetail>({
            url: `/v1/schedule-templates/${templateId}`,
            method: 'GET',
        });
    },

    /**
     * 更新排班模板
     * PUT /api/v1/schedule-templates/{templateId}
     */
    updateTemplate: async (
        templateId: number,
        params: UpdateScheduleTemplateParams
    ): Promise<ApiResponse<ScheduleTemplateDetail>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<ScheduleTemplateDetail>({
            url: `/v1/schedule-templates/${templateId}`,
            method: 'PUT',
            data: params,
        });
    },

    /**
     * 发布排班模板
     * POST /api/v1/schedule-templates/{templateId}/publish
     */
    publishTemplate: async (templateId: number): Promise<ApiResponse<void>> => {
        const httpClient = createHttpClient({
            baseURL: API_BASE_URL,
        });
        return httpClient.requestRaw<void>({
            url: `/v1/schedule-templates/${templateId}/publish`,
            method: 'POST',
        });
    },
};
