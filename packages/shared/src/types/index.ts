export * from './domain';

// 通用 API 响应结构
// 对应后端 Result<T>
export interface ApiResponse<T = any> {
    code: number;      // 状态码，例如 200 表示成功
    message: string;   // 提示信息
    data: T;           // 业务数据
    success: boolean;  // 是否成功
}

// 分页响应结构
export interface PageResult<T> {
    list: T[];
    total: number;
    pageNum: number;
    pageSize: number;
}
