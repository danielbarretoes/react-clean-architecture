# Clean Architecture for React: Professional Guide

## Table of Contents

1. [Philosophy and Principles](#1-philosophy-and-principles)
2. [Layered vs Clean Architecture](#2-layered-vs-clean-architecture)
3. [Project Structure](#3-project-structure)
4. [Data Flow Pattern](#4-data-flow-pattern)
5. [Path Aliases Configuration](#5-path-aliases-configuration)
6. [Multitenant Flow Example](#6-multitenant-flow-example)
7. [Benefits and Justification](#7-benefits-and-justification)
8. [Final Recommendations](#8-final-recommendations)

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

### 2.1 Directory Tree

```plain
src/
├── core/                          # Pure logic and foundations
│   ├── constants/                 # Global configurations
│   │   ├── routes.config.ts       # App route definitions
│   │   └── api-endpoints.ts       # API endpoints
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
│   │   ├── shared/                # Atomic UI
│   │   │   ├── button.component.tsx
│   │   │   └── input.component.tsx
│   │   └── feedback/               # Loading and error states
│   │       ├── skeleton.component.tsx
│   │       └── error-boundary.component.tsx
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

### 2.2 Layer Responsibilities

| Layer            | Responsibility           | What it Contains                 | What it Does NOT Contain         |
| ---------------- | ------------------------ | -------------------------------- | -------------------------------- |
| `core`           | Pure definitions         | Types, constants, configurations | HTTP calls, React state          |
| `infrastructure` | External data access     | Axios, services, adapters        | JSX, hooks, business logic       |
| `application`    | Business rules and state | Use cases, domain hooks, context | Visual components, CSS           |
| `presentation`   | User interface           | Components, pages, layouts       | Business logic, direct API calls |
| `routing`        | Navigation               | Route definitions, guards        | Heavy business logic             |

---

## 4. Data Flow Pattern

### 3.1 Unidirectional Data Flow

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

### 3.2 Flow Breakdown

1. **Presentation Layer** (`presentation/pages`): User clicks "Open Door".
2. **Application Layer** (`application/features`): Page calls `useOpenDoor().mutateAsync(id)`.
3. **Infrastructure Layer** (`infrastructure/services`): Hook triggers a mutation that calls `doorService.open(id)`.
4. **Core Layer** (`core/types/dtos`): Response DTO is validated.

---

## 5. Path Aliases Configuration

### 4.1 TypeScript Configuration (`tsconfig.json`)

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@core/*": ["./src/core/*"],
      "@infra/*": ["./src/infrastructure/*"],
      "@app/*": ["./src/application/*"],
      "@ui/*": ["./src/presentation/*"],
      "@routing/*": ["./src/routing/*"]
    }
  }
}
```

### 4.2 Vite Configuration (`vite.config.ts`)

```typescript
import { defineConfig } from "vite";
import path from "path";

export default defineConfig({
  resolve: {
    alias: {
      "@core": path.resolve(__dirname, "./src/core"),
      "@infra": path.resolve(__dirname, "./src/infrastructure"),
      "@app": path.resolve(__dirname, "./src/application"),
      "@ui": path.resolve(__dirname, "./src/presentation"),
      "@routing": path.resolve(__dirname, "./src/routing"),
    },
  },
});
```

### 4.3 Import Examples

```typescript
// Domain types
import { Door } from "@core/types";

// Domain hook
import { useDoors } from "@app/features/access-control";

// Infrastructure service
import { doorService } from "@infra/services/door.service";

// Presentation component
import { Button } from "@ui/components/shared";
```

---

## 6. Multitenant Flow Example

### 5.1 The Problem

In a multitenant application, every HTTP request must include the tenant identifier of the current user. This is solved through an **interceptor** that automatically injects the `X-Tenant-ID` header in all requests.

### 5.2 Interceptor Implementation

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

### 5.3 Complete Request Flow

```plain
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

## 7. Benefits and Justification

### 6.1 Error Isolation

If the "Access Control" module fails, the "Billing" or "User Management" code keeps running because they are in totally independent `features` folders.

```plain
✅ features/access-control/error → Does not affect features/members
✅ features/members/error → Does not affect features/access-control
```

### 6.2 Testing Ready

```plain
┌─────────────────────────────────────────────────────────┐
│  UNIT TESTING                                            │
│                                                          │
│  application/features/access-control/use-doors.test.ts  │
│                                                          │
│  mock: infra/services/door.service                      │
│  test: Filtering logic, pagination, permissions          │
│                                                          │
│  ✅ No running backend required                           │
│  ✅ No UI rendering required                              │
│  ✅ Fast and deterministic tests                          │
└─────────────────────────────────────────────────────────┘
```

### 6.3 Safe Refactoring

If you decide to switch from **Axios** to **Fetch** or from **React Query** to **SWR**:

> You only touch `infrastructure/api` and `infrastructure/services`. 90% of your code in `application` and `presentation` is unaware of the change.

| Change            | Affected Files                    | Untouched Files    |
| ----------------- | --------------------------------- | ------------------ |
| Axios → Fetch     | `infra/api/*`, `infra/services/*` | `app/*`, `ui/*`    |
| React Query → SWR | `app/features/*`                  | `infra/*`, `ui/*`  |
| CSS → Tailwind    | `ui/components/*`                 | `app/*`, `infra/*` |

---

## 8. Final Recommendations

### 7.1 When to Use Each Layer

| Situation                             | Correct Layer                     |
| ------------------------------------- | --------------------------------- |
| Define the shape of a domain object   | `core/types/models`               |
| Store the token in localStorage       | `infrastructure/store`            |
| Validate permissions before an action | `application/features/*`          |
| Create a generic button component     | `presentation/components/shared`  |
| Create a specific logs table          | `presentation/modules/logs-table` |
| Define app routes                     | `routing/app-routes.tsx`          |

### 7.2 Golden Rules

1. **Never import from an outer layer**: If you are in `application`, do not directly import from `presentation`.
2. **Hooks go in `application`**: Do not create hooks in `presentation/modules`. Hooks are business logic.
3. **Components go in `presentation`**: If it has JSX, it lives in `presentation`.
4. **Services go in `infrastructure`**: Communication with external APIs always in this layer.

### 7.3 Scalability

This structure is robust enough for:

- A team of **10+ developers** working in parallel
- A **side project** by a single person
- A **startup** that needs to iterate quickly

> **Note**: Numbers in folder names (`01-core`, `02-infrastructure`, etc.) are useful as a pedagogical tool to understand the hierarchy, but in a production repository it is recommended to omit them. Standard industry names and alphabetical order in the editor are sufficient to identify each layer.

---
