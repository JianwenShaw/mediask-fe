# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

MediAsk is a smart medical consultation system frontend monorepo with two applications:
- **Web** (`apps/web`): Admin & Doctor Portal (PC)
- **H5** (`apps/h5`): Patient Portal (Mobile H5 for WeChat)

## Commands

```bash
# Install dependencies
pnpm install

# Development
pnpm -C apps/web dev      # Web dev server
pnpm -C apps/h5 dev       # H5 dev server

# Build
pnpm -C apps/web build    # Build web for production
pnpm -C apps/h5 build     # Build h5 for production

# Preview production build
pnpm -C apps/web preview
pnpm -C apps/h5 preview

# Add packages
pnpm -C apps/web add <package>
pnpm -C apps/h5 add <package>
```

## Architecture

### Monorepo Structure
```
mediask-fe/
├── apps/web/           # Doctor & Admin Portal (PC Web)
│   └── src/
│       ├── layouts/    # AdminLayout, DoctorLayout
│       ├── pages/      # Pages organized by role (admin/, doctor/)
│       ├── router/     # React Router v7 config
│       └── components/
├── apps/h5/            # Patient Portal (Mobile H5)
└── packages/shared/    # Shared: auth toolkit, HTTP client, types, utils
```

### Key Shared Package (`packages/shared/src/`)
- `auth/`: Factory function pattern for authentication (createAuthToolkit, sessionManager, tokenStorage)
- `http/`: Axios client with interceptors (token injection, error handling, idempotency keys)
- `types/`: Domain types (User, Appointment, MedicalRecord, etc.)
- `utils/`: Functional programming utilities

## Tech Stack

- **Framework**: React 19 + TypeScript 5.9
- **Routing**: React Router v7 (declarative mode)
- **UI**: Ant Design v6 + Tailwind CSS v4
- **State**: Zustand (global), React Query (server state)
- **HTTP**: Axios with interceptors
- **Build**: Vite

## Coding Standards

### Naming Conventions
- **PascalCase**: Components, interfaces, types, enums (`UserProfile.tsx`, `interface UserData`)
- **camelCase**: Variables, functions, hooks, utils (`userList`, `useAuth.ts`, `dateUtils.ts`)
- **UPPER_SNAKE_CASE**: Constants (`MAX_RETRY_COUNT`)
- **Boolean variables**: Prefix with `is`, `has`, `should`, `can` (`isLoading`, `hasPermission`)
- **Event handlers**: `handle[Event]` for functions, `on[Event]` for props
- **No `I` or `T` prefixes** for types

### Functional-First Approach
- Prefer pure functions and function composition
- Prefer factory functions over `class` for infra modules
- Use `...` spread for immutability (never mutate state directly)
- Composition over inheritance

### TypeScript
- No `any`; use `unknown` and narrow it
- Explicit return types for exported functions
- Use utility types (`Pick`, `Omit`, `Partial`, `Record`)
- Prefer union types over enums for constants

### React Patterns
- Functional components with hooks
- Destructure props in signature or immediately inside
- Extract sub-components if component exceeds ~200 lines
- Use `useState` for UI state, React Query for server state, Zustand for global client state

### API Interaction
- Backend returns unified response: `{ code: number; msg: string; data: T; traceId: string; timestamp: number }`
- Token injection via axios interceptors
- Idempotency keys for POST/PUT/DELETE requests
- Token storage: accessToken in memory + sessionStorage, refreshToken in httpOnly cookie

### AI Consultation (SSE Streaming)
```typescript
// Use fetch with ReadableStream for SSE
const reader = response.body!.getReader();
const decoder = new TextDecoder();
while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  onChunk(decoder.decode(value));
}
```

## Important Notes

- **Documentation**: Always reference `MediAskDocs/` for architecture, DDD design, and business rules before implementing features
- **Backend**: Java Modular Monolith (DDD) - API contracts defined in docs
- **Security**: Always mask sensitive data (phone, ID card) before display; use DOMPurify with AI content
- **Environment**: Uses `VITE_*` variables (`VITE_API_BASE_URL`)

## Page Modules

**Web (Doctor/Admin)**:
- Login, Dashboard, Workbench, EMR editing/archiving, Prescription, Schedule
- Admin: Hospitals, Departments, Doctors, Drugs, Knowledge base, Audit logs

**H5 (Patient)**:
- Login, AI Consultation (SSE streaming), Summary, Doctor search, Schedule, Appointment creation/payment, My appointments, Medical records
