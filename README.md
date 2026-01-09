# TurboVets – Full Stack Coding Challenge

This repository contains my submission for the **TurboVets Full Stack Engineer coding challenge**.

The goal of this challenge was to demonstrate how I design and build secure, maintainable, real-world systems under time constraints, covering backend architecture, authentication, role-based access control (RBAC), monorepo structure, and frontend state management.

## Tech Stack

### Monorepo

- **Nx Workspace** - structured, scalable monorepo setup

The project uses an Nx monorepo to manage the backend and frontend as a single, cohesive codebase. This allows consistent tooling, shared configuration, and clear boundaries between services while remaining scalable as the system grows.

Under the timebox, no shared libraries were introduced; backend and frontend communicate strictly via API boundaries. Nx provides a natural path to introduce shared types or utilities in the future without restructuring the repository.

### Backend (API)

- **NestJS**
- **TypeORM**
- **SQLite** (file-backed, intentionally chosen for low setup overhead)
- **JWT Authentication**
- **Role-Based Access Control (RBAC)**

### Frontend (Dashboard)

- **Vue 3** (Composition API)
- **PrimeVue** (Aura theme via `@primeuix/themes`)
- **Pinia** for state management
- **Vue Router**
- **Dark / Light mode support**

### Testing

- **Jest** (API unit tests)

---

## Project Structure

```text
apps/
  api/            # NestJS backend
  dashboard/      # Vue 3 frontend
```

## Backend (API)

```text
apps/api/src/app/
  auth/           # Authentication & JWT logic
  rbac/           # Role-based access control
  tasks/          # Task CRUD endpoints
  entities/       # User, Organization, RoleAssignment, Task entities
```

## Frontend (Dashboard)

```text
apps/dashboard/src/
 app/api/ # HTTP client + API helpers
 composables/ # useTasks, useAuth
 components/ # TaskTable, TaskDialog
 views/ # LoginView, TasksView
 stores/ # Pinia auth store
```

## Architecture

The frontend follows a clean separation of concerns to ensure maintainability and scalability:

- **`app/api`** - **API Calls** - Contains all network requests, Axios/Fetch instances, and endpoint definitions.
- **`composables/`** - **Business Logic** - Encapsulates reusable logic, state management, and side effects using Vue's Composition API.
- **`components/`** - **Reusable UI** - Atomic design elements and UI patterns that are agnostic of specific page data.
- **`views/`** - **Page Orchestration** - Top-level containers that fetch data, combine components, and manage layout flow.

## Authentication & Security

The system implements a standard **JWT-based** authentication flow to ensure secure data access:

- **Authentication** - Users authenticate via an email and password exchange.
- **JWT Issuance** - Upon successful login, the server issues a JSON Web Token (JWT) access token.
- **Authorization** - All protected API endpoints require a valid JWT to be included in the request headers.
- **Automatic Interception** - Tokens are attached automatically to outgoing requests via a shared HTTP client (interceptor) to simplify frontend logic.
- **Server-Side Validation** - Unauthorized (missing token) or insufficiently privileged (wrong role) requests are strictly rejected by the server.

## Role-Based Access Control (RBAC)

The system utilizes a multi-tenant RBAC model where permissions are scoped at the **Organization** level rather than the **User** level.

#### Roles

- **Owner**
- **Admin**
- **Viewer**

#### Design

- Roles are not global attributes of a user. Instead, they are defined by a `RoleAssignment` entity:
  `Relationship: (userId, orgId, role)`

- A single user can have different roles acrros multiple organizations.
  This mirrors real-world multi-tenant systems and avoids hard-coding permissions at the user level.

#### Permission

- **Owner / Admin**
  - Create, update, and delete tasks
- **Viewer**
  - Read-only access
- All task queries are org-scoped and permission-checked server-side.

### Tasks Feature

- **Create, edit, delete, and list tasks**
- **Organization-scoped task ownership**
- **Status filtering** (Todo / In Progress / Done)
- **Client-side search and sorting**
- **Confirmation dialogs for destructive actions**
- **Graceful empty, loading, and error states**

## Data Model

### Core Entities

- **User**
  - id
  - email
  - passwordHash

- **Organization**
  - id
  - name

- **RoleAssignment**
  - userId
  - orgId
  - role (Owner | Admin | Viewer)

- **Task**
  - id
  - orgId
  - title
  - description
  - status
  - order
  - createdByUserId

### Entity Relationships (ERD)

User ──< RoleAssignment >── Organization  
Organization ──< Task  
User ──< Task (createdBy)

---

## API Overview

### Authentication

**POST /api/auth/login**

Request:

```json
{
  "email": "user@example.com",
  "password": "password"
}
```

Response:

```json
{
  "accessToken": "jwt-token"
}
```

**PUT /api/tasks/:id**

- Updates an existing task (Owner/Admin only).

**DELETE /api/tasks/:id**

- Deletes a task (Owner/Admin only).

## Frontend UX Highlights

- **Clean PrimeVue UI** - Built with fully accessible, modern components.
- **Modular Task UI** - Components are split into logical units (e.g., `TaskTable`, `TaskDialog`) for maintainability.
- **Reactive Composables** - Business logic and data orchestration are managed via Vue 3 Composables.
- **Smart State Management** - Minimal global state; logic is colocated within components where appropriate.
- **Theme Support** - Full Dark / Light mode support using PrimeVue design tokens.

## Dark Mode

The dashboard supports seamless switching between dark and light themes using **PrimeVue design tokens**.

- **Persistence** - Theme state is persisted in `localStorage` to remember user preference.
- **Implementation** - Toggling applies a CSS selector (`my-app-dark`) at the document root.
- **Consistency** - All colors rely on standardized tokens to ensure a consistent experience across all UI elements.

## Local Development

### Prerequisites

- **Node.js** (v18+ recommended)
- **npm**

### Installation

**Install dependencies**

```bash
npm install
```

**Run the backend**

```bash
npx nx serve api
```

API runs at:

```bash
http://localhost:3000/api
```

**Run the frontend**

```bash
npx nx serve dashboard
```

Dashboard runs at:

```bash
http://localhost:4200
```

### Environment Configuration

API `.env`

Location:

```bash
apps/api/.env
```

Example:

```env
JWT_SECRET=dev_super_secret_change_me
DB_PATH=apps/api/data/dev.sqlite
```

---

### Testing

API unit tests can be run with:

```bash
npx nx test api
```

---

### Timebox & Tradeoffs

This challenge was completed under an **8-hour** timebox.

Intentional tradeoffs:

- SQLite instead of a production database
- Minimal user-management UI (RBAC fully enforced server-side)
- Viewer role modeled and enforced, but not fully exposed via UI
- Focus on correctness, clarity, and architecture over feature breadth

These decisions were made deliberately to maximize signal within the allowed time.

---

### What I Would Do Next

With additional time:

- UI for managing organization members and roles
- Pagination and server-side filtering
- Audit logging
- Refresh token flow
- Expanded test coverage (RBAC edge cases, e2e tests)

---

### Final Notes

This project emphasizes:

- Clean system design
- Security-first thinking
- Practical RBAC modeling
- Maintainable frontend architecture
- Real-world engineering tradeoffs

Thank you for the opportunity to complete this challenge.

-- Aakash Takale
