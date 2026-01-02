import axios from 'axios';
import type {
    AxiosInstance,
    AxiosRequestConfig,
    AxiosResponse,
    InternalAxiosRequestConfig,
    AxiosError
} from 'axios';
import type { ApiResponse } from '../types';

// 默认配置
const defaultConfig: AxiosRequestConfig = {
    baseURL: '/api',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
};

// 业务错误处理函数
const handleBusinessError = (data: ApiResponse) => {
    console.error(`[Business Error] ${data.message}`);
    if (data.code === 401) {
        // window.location.href = '/login';
    }
};

// 网络错误处理函数
const handleNetworkError = (error: AxiosError) => {
    let message = '网络请求错误';
    if (error.response) {
        switch (error.response.status) {
            case 400: message = '请求参数错误'; break;
            case 401: message = '未授权，请登录'; break;
            case 403: message = '拒绝访问'; break;
            case 404: message = '请求地址出错'; break;
            case 500: message = '服务器内部错误'; break;
            default: message = `连接错误 ${error.response.status}`;
        }
    } else if (error.message.includes('timeout')) {
        message = '请求超时';
    } else if (error.message.includes('Network Error')) {
        message = '网络连接失败';
    }
    console.error(`[Network Error] ${message}`);
};

/**
 * 创建 HTTP 客户端的工厂函数
 * @param config Axios 配置
 */
export const createClient = (config: AxiosRequestConfig = defaultConfig) => {
    const instance: AxiosInstance = axios.create(config);

    // 请求拦截器
    instance.interceptors.request.use(
        (config: InternalAxiosRequestConfig) => {
            const token = localStorage.getItem('token');
            if (token && config.headers) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
        },
        (error: unknown) => Promise.reject(error)
    );

    // 响应拦截器
    instance.interceptors.response.use(
        (response: AxiosResponse<ApiResponse>) => {
            const { data } = response;
            // 假设 code === 200 为成功
            if (data.code === 200 || data.success) {
                // 直接返回 data，利用类型断言欺骗 Axios 的类型定义，
                // 让调用者直接拿到 ApiResponse 而不是 AxiosResponse
                return data as unknown as AxiosResponse<ApiResponse>;
            } else {
                handleBusinessError(data);
                return Promise.reject(data);
            }
        },
        (error: AxiosError) => {
            handleNetworkError(error);
            return Promise.reject(error);
        }
    );

    // 封装常用方法
    // 使用箭头函数确保没有 this 指向问题
    const get = <T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
        return instance.get(url, config) as Promise<ApiResponse<T>>;
    };

    const post = <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
        return instance.post(url, data, config) as Promise<ApiResponse<T>>;
    };

    const put = <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
        return instance.put(url, data, config) as Promise<ApiResponse<T>>;
    };

    const del = <T = any>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> => {
        return instance.delete(url, config) as Promise<ApiResponse<T>>;
    };

    return {
        instance, // 暴露原始实例以备不时之需
        get,
        post,
        put,
        delete: del, // delete 是关键字，导出时重命名或作为属性名
    };
};

// 导出默认实例
export const httpClient = createClient();

// 导出工厂函数以便创建其他实例（如连接第三方 API）
export default httpClient;
