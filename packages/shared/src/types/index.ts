export * from './domain';

/**
 * 通用 API 响应结构（对齐后端统一响应体 R<T>）
 *
 * 文档约定：
 * - code: 业务码（0 表示成功）
 * - msg: 提示信息
 * - data: 业务数据
 * - traceId: 全链路追踪 ID
 * - timestamp: 服务端时间戳（ms）
 */
export interface ApiResponse<T = unknown> {
    code: number;
    msg: string;
    data: T;
    traceId?: string;
    timestamp?: number;
}

/**
 * 兼容字段（某些网关/旧接口可能返回 message）
 * - 不建议业务侧直接依赖该类型；统一用 ApiResponse 为主。
 */
export interface LegacyApiResponse<T = unknown> {
    code: number;
    message: string;
    data: T;
    success?: boolean;
    traceId?: string;
    timestamp?: number;
}

// 分页响应结构
export interface PageResult<T> {
    list: T[];
    total: number;
    pageNum: number;
    pageSize: number;
}
