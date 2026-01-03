# @mediask/shared

前端共享包（供 `apps/web` 与 `apps/h5` 复用）。

## HTTP（对齐后端统一响应体 R<T>）

文档约定的响应体（`MediAskDocs/docs/02-CODE_STANDARDS.md`）：

- `code`: 业务码（**0 表示成功**）
- `msg`: 提示信息
- `data`: 业务数据
- `traceId` / `timestamp`

本包提供：

- `createHttpClient()`：创建可配置的 HTTP 客户端
- `httpClient`：默认实例（`baseURL=/api`，自动加 `Authorization` 与写请求 `Idempotency-Key`）
- `ApiError`：统一错误模型（业务错误/HTTP/网络错误）

### 使用示例

```ts
import { httpClient, createHttpClient, ApiError } from '@mediask/shared';

type UserInfo = { id: string; realName: string };

// 默认实例（从 localStorage.token 读取 token）
const user = await httpClient.get<UserInfo>('/v1/users/me');

// 自定义实例（注入 token 获取与未授权处理）
const api = createHttpClient({
  baseURL: '/api',
  getAccessToken: () => sessionStorage.getItem('token'),
  onUnauthorized: () => {
    // TODO: 跳转登录/清理会话
  },
});

try {
  await api.post<void>('/v1/appointments', { scheduleId: '1' });
} catch (e) {
  if (e instanceof ApiError) {
    console.log(e.kind, e.code, e.traceId);
  }
}
```

## 类型

`ApiResponse<T>` 已对齐后端 `R<T>`（`code/msg/data/traceId/timestamp`），并提供 `LegacyApiResponse<T>` 做兼容读取（仅用于容错）。

## 函数式工具（Functional-first）

提供一组轻量的函数式工具，方便在业务里坚持“纯函数 + 组合”的风格：

- `pipe` / `pipe2`：从左到右组合
- `compose2`：从右到左组合
- `Result` + `ok/err/mapResult/mapError/unwrapOr/tryCatch`
- `identity/noop/isDefined/assertNever`

示例：

```ts
import { pipe2, isDefined, tryCatch } from '@mediask/shared';

const toInt = (s: string) => Number.parseInt(s, 10);
const safeDouble = pipe2(toInt, (n) => n * 2);

const value = safeDouble('21');

const onlyDefined = ['a', undefined, 'b'].filter(isDefined);

const r = tryCatch(() => JSON.parse('{bad json}'), () => 'invalid_json' as const);
```

## 登录 / 会话（Session）

由于文档目前只明确了“JWT 无状态认证 + 统一响应体 `R<T>`（`code/msg/data`）”，但未固定登录接口字段名，本包提供**可配置**的会话模块：

- `createSessionManager()`：会话核心（tokens/user 状态、订阅、login/me/refresh）
- `TokenStorage`：token 存储适配（localStorage/sessionStorage/内存）
- `tryExtractAuthTokens()`：从常见字段名自动提取 token（`accessToken|token|refreshToken|expiresAt|expiresIn`）
- `createAuthToolkit()`：一站式创建 `httpClient + sessionManager`，并把 401 与会话清理串起来

### 使用示例（推荐：createAuthToolkit）

```ts
import { createAuthToolkit } from '@mediask/shared';

const { httpClient, sessionManager } = createAuthToolkit({
  baseURL: '/api',
  // 你可以按后端真实返回结构解析 user
  parseUser: (data) => (typeof data === 'object' && data ? (data as any) : null),
  // endpoints 可选：
  // - 若 baseURL='/api'，则默认会请求：
  //   - login:  /api/v1/auth/login（内部使用 '/v1/auth/login'）
  //   - me:     /api/v1/users/me   （内部使用 '/v1/users/me'）
  // - 你也可以直接填完整路径 '/api/v1/...'（会自动避免与 baseURL 重复拼接）
  endpoints: {
    loginPath: '/api/v1/auth/login',
    mePath: '/api/v1/users/me',
  },
  onUnauthorized: () => {
    // TODO: 跳转登录/提示
  },
});

await sessionManager.login({ username: 'demo', password: 'demo' }, { fetchMe: true });
const me = sessionManager.getSnapshot().user;
```


