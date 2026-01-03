export * from './apiError';
export * from './idempotency';
export * from './normalize';
export * from './client';

// 默认实例（按文档约定：code=0 成功，自动加 Authorization 与 Idempotency-Key）
import { createHttpClient } from './client';

export const httpClient = createHttpClient();
export default httpClient;
