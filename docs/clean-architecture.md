# Clean Architecture for React: Professional Guide

## Table of Contents

1. [Philosophy and Principles](#1-philosophy-and-principles)
2. [Layered vs Clean Architecture](#2-layered-vs-clean-architecture)
3. [Project Structure](#3-project-structure)
4. [Data Flow Pattern](#4-data-flow-pattern)
5. [Path Aliases Configuration](#5-path-aliases-configuration)
6. [Shadcn/UI Integration](#6-shadcnui-integration)
7. [Routing Layer](#7-routing-layer)
8. [Multitenant Flow Example](#8-multitenant-flow-example)
9. [Benefits and Justification](#9-benefits-and-justification)
10. [Final Recommendations](#10-final-recommendations)

---

## 1. Philosophy and Principles

### 1.1 Why Clean Architecture?

Clean Architecture is not a framework or a library — it is a **system of organization** that imposes strict rules on dependencies between layers. Its goal is to build software that is:

- **Testable**: Business logic does not depend on frameworks or UI.
- **Independent of frameworks**: Redux, React Query, Axios are implementation details.
- **Independent of the UI**: The interface can change without altering logic.
- **Independent of the database**: You can migrate from PostgreSQL to MongoDB without touching the logic.
- **Scalable**: Teams of 10+ developers can work in parallel without conflicts.

### 1.2 The Dependency Rule

```plain
┌─────────────────────────────────────────────────────────┐
│                    PRESENTATION                          │
│         (UI, Components, Pages, Layouts)                │
│                         ↓                                │
│                     APPLICATION                          │
│          (Use Cases, Hooks, State Management)           │
│                         ↓                                │
│                    INFRASTRUCTURE                        │
│         (APIs, Services, Adapters, Database)           │
│                         ↓                                │
│                       CORE                               │
│          (Types, Constants, Utilities)                  │
└─────────────────────────────────────────────────────────┘
```

> **Golden Rule**: Dependencies always point inward. `presentation` can depend on `application`, but never the other way around.

---

## 2. Layered vs Clean Architecture

This is a common source of confusion because **Clean Architecture IS a layered architecture**, but with a fundamental twist in the direction of dependencies. Here is the key difference explained to help you decide which to apply.

### 2.1 Layered Architecture (Traditional)

Classic "pie" structure (Top-Down). Layers are stacked one on top of another.

- **The Flow**: Presentation depends on Business Logic, and Business Logic depends on the Database (Infrastructure).
- **The Problem**: Business logic is "coupled" to the database. If you switch from MySQL to MongoDB, or from Axios to Fetch, you will likely need to rewrite part of your business logic because it "knows" how data is stored or requested.
- **Coupling**: High. The database is the foundation of everything.

> **Visualization:**
> `[ UI ] -> [ Business Logic ] -> [ Data Access / API ]`

### 2.2 Clean Architecture (Dependency Inversion)

Here the pie becomes an **Onion**. The radical difference is that the **Business Logic is at the center** and depends on nothing external.

- **The Dependency Rule**: Dependencies only go inward. The center does not know the outer layers exist.
- **Dependency Inversion**: Instead of Business Logic calling the Database, the Logic defines an **Interface (contract)** and the Database must adapt to it.
- **The Benefit**: Your "Access Control" logic is pure TypeScript. It does not care whether data comes from a JSON file, a REST API, or a SQL database.
- **Coupling**: Very low. Infrastructure is an interchangeable "detail".

> **Visualization:**
> `[ Infrastructure (Outer) ] -> [ Application / Use Cases ] -> [ Entities / Domain (Center) ]`

### 2.3 Direct Comparison

| Characteristic | Layered Architecture           | Clean Architecture                                 |
| :------------- | :----------------------------- | :------------------------------------------------- |
| **Dependency** | Downward (toward the DB).      | Toward the center (toward Domain).                 |
| **Focus**      | On the database and flow.      | On business Use Cases.                             |
| **Changes**    | Difficult to change infra.     | Very easy to change infrastructure.                |
| **Complexity** | Low/Medium (faster to set up). | High (requires more files/interfaces).             |
| **Testing**    | Hard to test without the DB.   | Very easy (test pure logic without complex mocks). |

### 2.4 Which Should You Choose for Your React Project?

For a **Multitenant SaaS Access Control System**, the answer is: **Clean Architecture (simplified for Frontend)**.

### Why?

Because in a SaaS, the **"Business"** (who can enter, what permissions the tenant has, schedule rules) is the most valuable asset.

1. If tomorrow you decide that `X-Tenant-ID` should not go in the header but in a cookie, in **Layered** you would have to touch many files.
2. In **Clean**, you only change the adapter in `Infrastructure` and the rest of the app keeps working the same.

### Code Difference Example

- **In Layered**: Your React Hook calls `axios.get('/api/doors')` directly. If you want to change Axios, you have to search through all your hooks.
- **In Clean**: Your Hook calls a `DoorService`. The `DoorService` is an interface. The actual Axios implementation lives outside. If you switch to React Query or Fetch, the Hook does not change a single line of code.

### 2.5 Summary

- **Layered**: Faster for prototypes or projects where the database is stable and will not change.
- **Clean**: For projects that will last years, where you want code that is easy to test, and where business logic is complex.

---

## 3. Project Structure

### 3.1 Directory Tree

```plain
src/
├── core/                          # Pure logic and foundations
│   ├── constants/                 # Global configurations
│   │   ├── routes.config.ts       # App route definitions
│   │   └── api-endpoints.ts       # API endpoints
│   ├── lib/                       # Shared utilities (Shadcn cn(), helpers)
│   │   └── utils.ts
│   ├── types/                     # Data contracts
│   │   ├── models/                # Domain entities
│   │   │   └── door.model.ts
│   │   └── dtos/                  # Data Transfer Objects
│   │       ├── login-request.dto.ts
│   │       └── door-response.dto.ts
│   ├── utils/                     # Pure helper functions
│   │   ├── formatters.ts
│   │   └── validators.ts
│   └── config/                    # Environment configuration
│       ├── env.ts
│       └── query-client.ts
│
├── infrastructure/               # Data access layer
│   ├── api/                       # HTTP client instance
│   │   └── axios-instance.ts     # Axios with interceptors
│   ├── services/                 # Data access implementations
│   │   ├── auth.service.ts
│   │   └── door.service.ts
│   └── store/                     # Storage adapters
│       └── local-storage.adapter.ts
│
├── application/                   # Business rules and state
│   ├── auth/                      # Auth context and hooks
│   │   ├── use-auth.ts
│   │   └── rbac-guard.tsx
│   ├── tenant/                    # Multi-tenant context
│   │   ├── use-tenant.ts
│   │   └── tenant.provider.tsx
│   └── features/                 # Domain hooks (React Query)
│       ├── access-control/       # Access control domain
│       │   ├── use-doors.ts
│       │   ├── use-logs.ts
│       │   └── use-open-door.ts
│       └── members/               # User management domain
│           ├── use-staff.ts
│           └── use-invite-member.ts
│
├── presentation/                  # User interface layer
│   ├── components/                # Reusable components
│   │   ├── ui/                    # Shadcn components (Button, Input, Dialog...)
│   │   │   ├── button.tsx
│   │   │   ├── dialog.tsx
│   │   │   └── input.tsx
│   │   └── shared/                # Custom components built on top of Shadcn
│   │       ├── button.component.tsx
│   │       └── input.component.tsx
│   ├── layouts/                   # Page structures
│   │   ├── dashboard-layout.tsx
│   │   └── auth-layout.tsx
│   ├── modules/                   # Feature-specific UI (Screen-level)
│   │   ├── access-table/          # Access table module
│   │   │   ├── access-table.page.tsx
│   │   │   ├── access-table.styles.ts
│   │   │   └── access-table.types.ts
│   │   └── camera-grid/           # Camera grid module
│   │       └── camera-grid.page.tsx
│   └── pages/                     # Routing pages
│       ├── logs-page.tsx
│       └── settings-page.tsx
│
├── routing/                       # Navigation layer
│   ├── app-routes.tsx             # Route definitions
│   └── guards/                     # Route protectors
│       ├── auth-guard.tsx
│       └── tenant-guard.tsx
│
├── App.tsx                        # Global providers wrapper
└── main.tsx                       # Entry point
```

### 3.2 Layer Responsibilities

| Layer            | Responsibility           | What it Contains                          | What it Does NOT Contain         |
| ---------------- | ------------------------ | ----------------------------------------- | -------------------------------- |
| `core`           | Pure definitions         | Types, constants, utilities, `cn()` utils | HTTP calls, React state          |
| `infrastructure` | External data access     | Axios, services, adapters                 | JSX, hooks, business logic       |
| `application`    | Business rules and state | Use cases, domain hooks, context          | Visual components, CSS           |
| `presentation`   | User interface           | Components, pages, layouts, Shadcn `ui/`  | Business logic, direct API calls |
| `routing`        | Navigation               | Route definitions, guards                 | Heavy business logic             |

---

## 4. Data Flow Pattern

### 4.1 Unidirectional Data Flow

```plain
User Action
     │
     ▼
┌─────────────┐
│   Page      │  ← Receives user events
└──────┬──────┘
       │  calls hook
       ▼
┌─────────────┐
│  useCase    │  ← Executes business logic
└──────┬──────┘
       │  calls service
       ▼
┌─────────────┐
│  Service    │  ← Handles API communication
└──────┬──────┘
       │  makes HTTP request
       ▼
┌─────────────┐
│  API Layer  │  ← Interceptors, error handling
└─────────────┘
```

### 4.2 Flow Breakdown

1. **Presentation Layer** (`presentation/pages`): User clicks "Open Door".
2. **Application Layer** (`application/features`): Page calls `useOpenDoor().mutateAsync(id)`.
3. **Infrastructure Layer** (`infrastructure/services`): Hook triggers a mutation that calls `doorService.open(id)`.
4. **Core Layer** (`core/types/dtos`): Response DTO is validated.

---

## 5. Path Aliases Configuration

### 5.1 TypeScript Configuration (`tsconfig.app.json`)

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@core/*": ["./src/core/*"],
      "@core": ["./src/core"],
      "@infra/*": ["./src/infrastructure/*"],
      "@infra": ["./src/infrastructure"],
      "@app/*": ["./src/application/*"],
      "@app": ["./src/application"],
      "@ui/*": ["./src/presentation/*"],
      "@ui": ["./src/presentation"],
      "@routing/*": ["./src/routing/*"],
      "@routing": ["./src/routing"],
      "@/components/*": ["./src/presentation/components/*"],
      "@/components": ["./src/presentation/components"],
      "@/ui/*": ["./src/presentation/components/ui/*"],
      "@/ui": ["./src/presentation/components/ui"]
    }
  }
}
```

### 5.2 Vite Configuration (`vite.config.ts`)

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@core": path.resolve(__dirname, "./src/core"),
      "@infra": path.resolve(__dirname, "./src/infrastructure"),
      "@app": path.resolve(__dirname, "./src/application"),
      "@ui": path.resolve(__dirname, "./src/presentation"),
      "@routing": path.resolve(__dirname, "./src/routing"),
      "@/components": path.resolve(__dirname, "./src/presentation/components"),
      "@/ui": path.resolve(__dirname, "./src/presentation/components/ui"),
    },
  },
});
```

### 5.3 Import Examples

```typescript
// Domain types
import { Door } from "@core/types";

// Core utilities (Shadcn cn())
import { cn } from "@core/lib/utils";

// Domain hook
import { useDoors } from "@app/features/access-control";

// Infrastructure service
import { doorService } from "@infra/services/door.service";

// Shadcn UI component
import { Button } from "@/ui/button";

// Custom component built on Shadcn
import { Button } from "@ui/components/shared";
```

---

## 6. Shadcn/UI Integration

### 6.1 What is Shadcn/UI?

Shadcn/UI is **not** an external library you install as a dependency. It is **copy-paste source code** that lives directly in your project. This is a deliberate design choice — you own the code, you can modify it, and you can swap it out without touching your business logic.

### 6.2 Where Does Each Part Go?

#### Shadcn Components (`components/ui`)

**Location:** `src/presentation/components/ui/`

**Reason:** These are atomic, visual building blocks (Button, Input, Dialog). They are purely presentational and contain no business logic. They are the base of your design system.

```
src/presentation/components/ui/
├── button.tsx
├── dialog.tsx
├── input.tsx
└── ...
```

#### Shadcn Utilities (`lib/utils.ts`)

**Location:** `src/core/lib/utils.ts`

**Reason:** The `cn()` function (clsx + tailwind-merge) is a utility used by every Shadcn component. Placing it in **Core** means any layer can use it without violating dependency rules.

```
src/core/lib/utils.ts   ← cn() function here
```

### 6.3 Components.json Configuration

When you run `npx shadcn@latest init`, configure it to match your Clean Architecture paths:

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "default",
  "tailwind": {
    "config": "tailwind.config.js",
    "css": "src/index.css",
    "baseColor": "slate",
    "cssVariables": true
  },
  "aliases": {
    "components": "@/components",
    "ui": "@/ui",
    "utils": "@/core/lib/utils"
  }
}
```

This produces:

| Alias             | Resolves To                      |
| ----------------- | -------------------------------- |
| `@/ui`            | `src/presentation/components/ui` |
| `@/components`    | `src/presentation/components`    |
| `@/components/ui` | `src/presentation/components/ui` |
| `@core/lib/utils` | `src/core/lib/utils`             |

### 6.4 Why This Placement Matters

#### Independence of UI

If you decide to replace Shadcn with another component library (e.g., MUI, Radix primitives), you simply delete `presentation/components/ui`. Your business logic in `application` and your services in `infrastructure` are completely unaware of the change.

```
✅ Delete src/presentation/components/ui
✅ Install new library
✅ Update src/presentation/components/shared/* (your wrappers)
✅ Business logic unchanged
```

#### Clean Imports

In your pages or modules, imports are semantically correct:

```typescript
// Semantically correct: importing from the Presentation layer
import { Button } from "@/ui/button";
import { DataCard } from "@ui/components/shared/data-card";
```

#### Pro Tip: Keep Business Logic Out of Shadcn Components

Shadcn components should remain **purely presentational**. If a `Select` component needs to load a list of Tenants:

```
❌ BAD:  Fetch inside the Shadcn component
        src/presentation/components/ui/tenant-select.tsx
        └── useQuery(GET_TENANTS)  ❌ Couples UI to API

✅ GOOD: Pass data via props from your module/page
        src/presentation/modules/tenant-form/tenant-form.page.tsx
        └── const { data } = useTenants()
        └── <TenantSelect options={data} />
```

---

## 7. Routing Layer

### 7.1 Overview

For a **Multitenant Access Control** system, `react-router-dom` is the engine that connects URLs to your **Application and Presentation layers**. Following Clean Architecture, the router is not a giant file at the root — it is a dedicated layer that orchestrates security (Guards) and module loading.

**Location:** `src/routing/`

**Key files:**

- `app-routes.tsx` — Route object definitions (configuration)
- `app-router.tsx` — Component that renders the `RouterProvider`
- `guards/` — Protection logic (Auth, Tenant, RBAC)

### 7.2 Directory Structure

```
src/routing/
├── app-routes.tsx        # createBrowserRouter with route tree
├── guards/
│   ├── auth-guard.tsx    # Validates authentication state
│   └── tenant-guard.tsx # Validates tenant/subdomain
└── components/
    └── full-screen-loader.tsx  # Loading state for guards
```

### 7.3 Professional Implementation (Data Router)

The current best practice is using `createBrowserRouter`. It supports **Loaders** for data prefetching before components render, and enables **Code Splitting** via React `lazy()`.

```typescript
// src/routing/app-routes.tsx
import { createBrowserRouter, Navigate } from "react-router-dom";
import { lazy } from "react";
import { AuthGuard } from "./guards/auth-guard";
import { TenantGuard } from "./guards/tenant-guard";
import { DashboardLayout } from "@ui/layouts/dashboard-layout";
import { FullScreenLoader } from "./components/full-screen-loader";

// Code splitting — pages load only when navigated to
const LoginPage = lazy(() => import("@ui/pages/auth/login-page"));
const DoorsPage = lazy(() => import("@ui/pages/access/doors-page"));
const LogsPage = lazy(() => import("@ui/pages/access/logs-page"));
const NotFoundPage = lazy(() => import("@ui/pages/not-found-page"));

export const router = createBrowserRouter([
  {
    // Tenant Guard: Validates subdomain before any auth logic runs
    element: <TenantGuard />,
    children: [
      { path: "/login", element: <LoginPage /> },
      {
        // Auth Guard: Validates user is authenticated
        element: <AuthGuard />,
        children: [
          {
            element: <DashboardLayout />,
            children: [
              { path: "/", element: <Navigate to="/doors" replace /> },
              { path: "/doors", element: <DoorsPage /> },
              { path: "/logs", element: <LogsPage /> },
            ],
          },
        ],
      },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
]);
```

### 7.4 Guard Implementation

Guards are the security layer between routing and rendering. The **TenantGuard must run first** to ensure the tenant exists before any door or user logic executes.

```typescript
// src/routing/guards/tenant-guard.tsx
import { Outlet, Navigate } from "react-router-dom";
import { useTenant } from "@app/tenant";
import { FullScreenLoader } from "../components/full-screen-loader";

export const TenantGuard = () => {
  const { isTenantValid, isLoading } = useTenant();

  if (isLoading) return <FullScreenLoader />;

  if (!isTenantValid) {
    return <Navigate to="/invalid-tenant" replace />;
  }

  return <Outlet />;
};
```

```typescript
// src/routing/guards/auth-guard.tsx
import { Outlet, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@app/auth/use-auth";
import { FullScreenLoader } from "../components/full-screen-loader";

export const AuthGuard = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <FullScreenLoader />;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};
```

### 7.5 Integration in App.tsx

The global entry point wraps the router with the necessary providers. Route definitions stay in the Routing layer.

```tsx
// src/App.tsx
import { RouterProvider } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { router } from "@routing/app-routes";
import { queryClient } from "@core/config/query-client";
import { TenantProvider } from "@app/tenant/tenant.provider";
import { AuthProvider } from "@app/auth/auth.provider";

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TenantProvider>
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
      </TenantProvider>
    </QueryClientProvider>
  );
}
```

### 7.6 Why This Is Scalable

| Benefit                  | How It Works                                                                         |
| ------------------------ | ------------------------------------------------------------------------------------ |
| **Code Splitting**       | `lazy()` imports pages only when navigated to, reducing initial bundle size          |
| **Breadcrumbs & Titles** | Centralized route objects make it easy to generate breadcrumbs from the current path |
| **Isolation**            | `TenantGuard` ensures no door or user logic runs outside a valid tenant environment  |
| **Nested Guards**        | Guards compose naturally: `TenantGuard` → `AuthGuard` → `DashboardLayout`            |

### 7.7 Guard Execution Order

```
Request: https://acme.dashboard.com/doors

1. TenantGuard checks subdomain (acme)
       │
       ▼
2. AuthGuard checks authentication token
       │
       ▼
3. DashboardLayout renders with sidebar/header
       │
       ▼
4. DoorsPage renders (code-split, loaded on demand)
```

---

## 8. Multitenant Flow Example

### 8.1 The Problem

In a multitenant application, every HTTP request must include the tenant identifier of the current user. This is solved through an **interceptor** that automatically injects the `X-Tenant-ID` header in all requests.

### 7.2 Interceptor Implementation

```typescript
// infrastructure/api/axios-instance.ts
import axios from "axios";
import { useTenant } from "@app/tenant";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

axiosInstance.interceptors.request.use((config) => {
  const { tenantId } = useTenant.getState();
  if (tenantId) {
    config.headers["X-Tenant-ID"] = tenantId;
  }
  return config;
});

export default axiosInstance;
```

### 7.3 Complete Request Flow

```
1. User → Click on "Open Door"
                │
                ▼
2. Page (presentation) → calls useOpenDoor().mutateAsync(doorId)
                │
                ▼
3. Hook (application) → Executes validation logic, triggers mutation
                │
                ▼
4. Service (infrastructure) → doorService.open(doorId)
                │
                ▼
5. Axios Interceptor → Adds X-Tenant-ID header
                │
                ▼
6. Backend → Validates tenant, executes action
```

---

## 9. Benefits and Justification

### 9.1 Error Isolation

If the "Access Control" module fails, the "Billing" or "User Management" code keeps running because they are in totally independent `features` folders.

```
✅ features/access-control/error → Does not affect features/members
✅ features/members/error → Does not affect features/access-control
```

### 9.2 Testing Ready

```
┌─────────────────────────────────────────────────────────┐
│  UNIT TESTING                                            │
│                                                          │
│  application/features/access-control/use-doors.test.ts   │
│                                                          │
│  mock: infra/services/door.service                       │
│  test: Filtering logic, pagination, permissions           │
│                                                          │
│  ✅ No running backend required                          │
│  ✅ No UI rendering required                            │
│  ✅ Fast and deterministic tests                       │
└─────────────────────────────────────────────────────────┘
```

### 9.3 Safe Refactoring

If you decide to switch from **Axios** to **Fetch** or from **React Query** to **SWR**:

> You only touch `infrastructure/api` and `infrastructure/services`. 90% of your code in `application` and `presentation` is unaware of the change.

| Change            | Affected Files                    | Untouched Files    |
| ----------------- | --------------------------------- | ------------------ |
| Axios → Fetch     | `infra/api/*`, `infra/services/*` | `app/*`, `ui/*`    |
| React Query → SWR | `app/features/*`                  | `infra/*`, `ui/*`  |
| Shadcn → MUI      | `ui/components/*`                 | `app/*`, `infra/*` |

---

## 10. Final Recommendations

### 10.1 When to Use Each Layer

| Situation                              | Correct Layer                         |
| -------------------------------------- | ------------------------------------- |
| Define the shape of a domain object    | `core/types/models`                   |
| Store the token in localStorage        | `infrastructure/store`                |
| Validate permissions before an action  | `application/features/*`              |
| Create a generic button component      | `presentation/components/ui` (Shadcn) |
| Build a button that uses Shadcn        | `presentation/components/shared`      |
| Create a specific logs table           | `presentation/modules/logs-table`     |
| Define app routes and router config    | `routing/app-routes.tsx`              |
| Protect routes (Auth/Tenant checks)    | `routing/guards/*`                    |
| Shadcn `cn()` utility                  | `core/lib/utils.ts`                   |
| Create a full-screen loading component | `routing/components/*`                |

### 10.2 Golden Rules

1. **Never import from an outer layer**: If you are in `application`, do not directly import from `presentation`.
2. **Hooks go in `application`**: Do not create hooks in `presentation/modules`. Hooks are business logic.
3. **Components go in `presentation`**: If it has JSX, it lives in `presentation`.
4. **Services go in `infrastructure`**: Communication with external APIs always in this layer.
5. **Shadcn components go in `presentation/components/ui`**: They are pure UI primitives with no business logic.
6. **Keep Shadcn components dumb**: Never add `useQuery` or business logic inside `presentation/components/ui`.

### 10.3 Scalability

This structure is robust enough for:

- A team of **10+ developers** working in parallel
- A **side project** by a single person
- A **startup** that needs to iterate quickly

> **Note**: Numbers in folder names (`01-core`, `02-infrastructure`, etc.) are useful as a pedagogical tool to understand the hierarchy, but in a production repository it is recommended to omit them. Standard industry names and alphabetical order in the editor are sufficient to identify each layer.

---

_Document generated for react-clean-architecture — Clean Architecture adapted to React_
