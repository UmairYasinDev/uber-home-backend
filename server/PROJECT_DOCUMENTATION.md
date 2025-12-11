# 📚 MS-SAAS-Boilerplate - Project Documentation

> A comprehensive guide for beginners to understand this Multi-Tenant SaaS Backend built with NestJS and TypeScript.

---

## 📖 Table of Contents

1. [Beginner's Glossary](#-beginners-glossary)
2. [Project Overview](#-project-overview)
3. [File Structure & Summaries](#-file-structure--summaries)
4. [Authentication Flow](#-authentication-flow)
5. [Endpoint Flows](#-endpoint-flows)
6. [Database Schema](#-database-schema)

---

## 🔤 Beginner's Glossary

### NestJS & TypeScript Terms

| Term | Simple Explanation |
|------|-------------------|
| **Module** | A container that groups related code (like a folder but for functionality). Every feature in NestJS has its own module. |
| **Controller** | Handles incoming HTTP requests (like GET, POST) and returns responses. Think of it as a "receptionist" that directs traffic. |
| **Service** | Contains the actual business logic. Controllers call services to do the real work. |
| **Entity** | A TypeScript class that represents a database table. Each property becomes a column. |
| **DTO (Data Transfer Object)** | Defines the shape of data coming in (request body). Used for validation. |
| **Guard** | A "security check" that runs before a controller method. Can block or allow requests. |
| **Middleware** | Code that runs on EVERY request before it reaches the controller. |
| **Interceptor** | Code that can transform the response after the controller finishes. |
| **Decorator** | Special annotations starting with `@` that add metadata or behavior to classes/methods. |
| **Repository** | A class that handles database operations (CRUD) for an entity. |
| **Injectable** | A class that can be "injected" into other classes. NestJS creates and manages instances automatically. |
| **Pipe** | Transforms or validates incoming data before it reaches the controller. |

### Authentication Terms

| Term | Simple Explanation |
|------|-------------------|
| **JWT (JSON Web Token)** | A secure "ticket" that proves you're logged in. Contains encoded user info. |
| **Access Token** | Short-lived JWT (15 min) sent with every request to prove identity. |
| **Refresh Token** | Long-lived JWT (7 days) used only to get new access tokens when they expire. |
| **Sliding Session** | Every time you use the refresh token, its expiration extends (like a "keep alive"). |
| **bcrypt** | A library that securely hashes passwords (one-way encryption). |
| **Payload** | The data stored inside a JWT (user id, email, roles, tenant id). |

### Multi-Tenancy Terms

| Term | Simple Explanation |
|------|-------------------|
| **Tenant** | A business/organization using your SaaS platform. Each gym is a separate tenant. |
| **Multi-Tenant** | One application serving multiple isolated businesses from a single codebase. |
| **Tenant Isolation** | Each tenant can only see their own data, not other tenants' data. |
| **RBAC (Role-Based Access Control)** | Users have roles, roles have permissions. Access is based on your role. |

---

## 🎯 Project Overview

### What is this project?

A **Multi-Tenant SaaS Backend** for gym management. Multiple gym businesses can use the same application, but each sees only their own data (members, staff, etc.).

### Technology Stack

- **NestJS 11.x** - Backend framework (like Express.js but more structured)
- **TypeORM** - Database ORM (converts TypeScript classes to database tables)
- **PostgreSQL** - Database
- **JWT** - Authentication tokens
- **Swagger** - Auto-generated API documentation

### User Roles (3 Levels)

```
┌─────────────────────────────────────────────────────────────┐
│  SUPER_ADMIN (Level 0)                                      │
│  ├── Can access ALL tenants                                 │
│  ├── Creates new tenants (gyms)                             │
│  └── Platform-wide control                                  │
├─────────────────────────────────────────────────────────────┤
│  BUSINESS_ADMIN (Level 1)                                   │
│  ├── Manages ONE tenant (their gym)                         │
│  ├── Creates staff users                                    │
│  └── Cannot see other tenants                               │
├─────────────────────────────────────────────────────────────┤
│  STAFF (Level 2)                                            │
│  ├── Limited access within their tenant                     │
│  └── Basic operations only                                  │
└─────────────────────────────────────────────────────────────┘
```

---

## 📁 File Structure & Summaries

### Root Files

| File | Purpose |
|------|---------|
| `main.ts` | **Application entry point.** Bootstraps NestJS, sets up Swagger docs, global pipes, filters, and interceptors. Listens on port 3000. |
| `app.module.ts` | **Root module.** Imports all feature modules, configures database connection, rate limiting (throttler), and global middleware. |

### 📂 `/src/config/` - Configuration

| File | Summary |
|------|---------|
| `app.config.ts` | General app settings (port, name, cors). Reads from environment variables. |
| `auth.config.ts` | JWT secrets and expiration times. Access token: 15min, Refresh token: 7days. |
| `database.config.ts` | PostgreSQL connection settings (host, port, username, password, database name). |

### 📂 `/src/common/` - Shared Utilities

#### `/constants/` - Enums (Fixed Values)

| File | Summary |
|------|---------|
| `role-level.enum.ts` | Defines 3 role levels: `SUPER_ADMIN=0`, `BUSINESS_ADMIN=1`, `STAFF=2`. Lower number = higher power. |
| `tenant-status.enum.ts` | Tenant states: `ACTIVE`, `SUSPENDED`, `PENDING`. Only active tenants can log in. |
| `user-status.enum.ts` | User states: `ACTIVE`, `INACTIVE`, `SUSPENDED`. Only active users can log in. |

#### `/entities/` - Base Classes for Entities

| File | Summary |
|------|---------|
| `base.entity.ts` | **Parent class for ALL entities.** Provides: `id` (UUID), `createdAt`, `updatedAt`, `deletedAt` (soft delete). |
| `tenant-scoped.entity.ts` | **Parent class for tenant-specific entities.** Extends BaseEntity, adds: `tenantId`, `createdBy`, `updatedBy` for isolation. |

#### `/guards/` - Security Checkpoints

| File | Summary |
|------|---------|
| `jwt-auth.guard.ts` | **Protects routes requiring login.** Checks for valid JWT access token. Allows routes marked with `@Public()` to skip. |
| `roles.guard.ts` | **Enforces role requirements.** Checks if user's role level is high enough. SUPER_ADMIN (level 0) bypasses all role checks. |
| `tenant.guard.ts` | **Ensures tenant isolation.** Verifies user can only access their own tenant's data. SUPER_ADMIN can access all tenants. |
| `permissions.guard.ts` | **Fine-grained permission checks.** Verifies user has specific permissions (e.g., `users:create`). |

#### `/middleware/` - Request Preprocessing

| File | Summary |
|------|---------|
| `correlation-id.middleware.ts` | Adds a unique ID to each request for tracking/debugging across logs. |
| `logger.middleware.ts` | Logs every incoming request (method, URL, response time). |
| `tenant-context.middleware.ts` | Extracts tenant info from request and makes it available throughout the request lifecycle. |

#### `/interceptors/` - Response Processing

| File | Summary |
|------|---------|
| `transform.interceptor.ts` | **Wraps ALL responses** in a standard format: `{ success: true, message: "...", data: {...}, meta: {...} }`. |

#### `/decorators/` - Custom Annotations

| File | Summary |
|------|---------|
| `roles.decorator.ts` | `@Roles(RoleLevel.SUPER_ADMIN)` - Marks which roles can access a route. |
| `public.decorator.ts` | `@Public()` - Marks a route as accessible without login. |
| `permissions.decorator.ts` | `@Permissions('users:create')` - Marks required permissions for a route. |
| `current-user.decorator.ts` | `@CurrentUser()` - Extracts logged-in user from request in controller. |
| `tenant.decorator.ts` | `@CurrentTenant()` - Extracts current tenant from request. |

### 📂 `/src/modules/` - Feature Modules

#### `/auth/` - Authentication Module

| File | Summary |
|------|---------|
| `auth.module.ts` | Configures JWT strategy, imports UserModule, exports AuthService. |
| `auth.controller.ts` | **3 endpoints:** `/login`, `/refresh`, `/logout`. Handles HTTP layer. |
| `auth.service.ts` | **Core auth logic:** validates users, generates JWTs, manages refresh tokens with sliding session. |
| `/dto/login.dto.ts` | Validates login request: `{ email: string, password: string }`. |
| `/dto/auth-response.dto.ts` | Defines login response shape: `{ accessToken, refreshToken, user }`. |
| `/dto/refresh-token.dto.ts` | Validates refresh request: `{ refreshToken: string }`. |
| `/entities/refresh-token.entity.ts` | Database table for storing refresh tokens (userId, token, expiresAt, isRevoked). |
| `/strategies/jwt.strategy.ts` | **Validates access tokens.** Extracts payload, loads user from database. |
| `/strategies/jwt-refresh.strategy.ts` | **Validates refresh tokens.** Uses different secret than access tokens. |

#### `/users/` - Users Module

| File | Summary |
|------|---------|
| `users.module.ts` | Basic module setup, exports UsersService. |
| `users.service.ts` | **User operations:** `findOne(id)`, `findByEmail(email)`. Loads user with their roles. |
| `/entities/user.entity.ts` | User table: email, password (hidden), firstName, lastName, status, tenantId, roles. |

#### `/tenants/` - Tenants Module (Multi-Tenancy)

| File | Summary |
|------|---------|
| `tenants.module.ts` | Imports Role, User, Plan entities for tenant creation. |
| `tenants.controller.ts` | **1 endpoint:** `POST /tenants` (Super Admin only). |
| `tenants.service.ts` | **Creates tenant with transaction:** 1) Tenant record, 2) Business Admin role, 3) Business Admin user. All or nothing. |
| `/dto/create-tenant.dto.ts` | Validates: `{ name, subdomain, adminEmail, adminPassword, adminFirstName, adminLastName, planName }`. |
| `/entities/tenant.entity.ts` | Tenant table: name, subdomain, status, subscriptionId, subscriptionStartDate, subscriptionEndDate. |

#### `/rbac/` - Role-Based Access Control

| File | Summary |
|------|---------|
| `rbac.module.ts` | Provides RbacService globally. |
| `rbac.service.ts` | **Role & Permission operations:** create roles, assign permissions, check permissions. |
| `/entities/role.entity.ts` | Role table: name, level (0/1/2), tenantId (null for Super Admin), permissions (many-to-many). |
| `/entities/permission.entity.ts` | Permission table: name, description, resource, action. Example: `users:create`. |

#### `/subscriptions/` - Subscription Plans

| File | Summary |
|------|---------|
| `subscriptions.module.ts` | Provides SubscriptionsService globally. |
| `subscriptions.service.ts` | Manages plans, currently just seeds default plans. |
| `/entities/plan.entity.ts` | Plan table: name (Basic/Premium/Enterprise), description, price, durationInDays, features (JSON), isActive. |

### 📂 `/src/database/` - Database Setup

| File | Summary |
|------|---------|
| `data-source.ts` | TypeORM DataSource configuration for migrations. Loads entities, configures PostgreSQL connection. |

---

## 🔐 Authentication Flow

### How JWT Works (Simplified)

```
┌─────────────────────────────────────────────────────────────────────┐
│                         JWT TOKEN STRUCTURE                         │
├─────────────────────────────────────────────────────────────────────┤
│  Header.Payload.Signature                                           │
│                                                                     │
│  Header:    { "alg": "HS256", "typ": "JWT" }                       │
│  Payload:   { "sub": "user-uuid", "email": "...", "roles": [...] } │
│  Signature: HMACSHA256(header + payload, SECRET_KEY)                │
│                                                                     │
│  The signature PROVES the token wasn't tampered with!               │
└─────────────────────────────────────────────────────────────────────┘
```

### Two Token System

```
ACCESS TOKEN (Short-lived: 15 minutes)
├── Sent in Authorization header: "Bearer <token>"
├── Used for EVERY API request
├── If expired → use refresh token to get new one
└── Contains: userId, email, roles, tenantId

REFRESH TOKEN (Long-lived: 7 days, with Sliding Session)
├── Sent in request body to /auth/refresh
├── Used ONLY to get new access tokens
├── Sliding Session: expiration extends on each use
└── Stored in database (can be revoked)
```

### Sliding Session Explained

```
Day 1: Login → Refresh token expires Day 8
Day 5: Use refresh token → Expiration EXTENDED to Day 12
Day 10: Use refresh token → Expiration EXTENDED to Day 17
...
If you don't use for 7+ days → Token expires, must login again
```

---

## 🔄 Endpoint Flows

### 🔑 SUPER ADMIN Flows

#### 1. Login as Super Admin

**Endpoint:** `POST /auth/login`  
**No authentication required**

```
Request Body:
{
  "email": "admin@system.com",
  "password": "abc123##"
}
```

**Flow:**

```
┌──────────────────────────────────────────────────────────────────────────┐
│ 1. REQUEST ARRIVES                                                       │
│    POST /auth/login                                                      │
│    Body: { email, password }                                             │
├──────────────────────────────────────────────────────────────────────────┤
│ 2. MIDDLEWARE LAYER                                                      │
│    File: correlation-id.middleware.ts → Adds unique request ID           │
│    File: logger.middleware.ts → Logs "POST /auth/login"                  │
├──────────────────────────────────────────────────────────────────────────┤
│ 3. VALIDATION (Global ValidationPipe)                                    │
│    File: main.ts (ValidationPipe configured here)                        │
│    File: login.dto.ts → Validates email format, password not empty       │
├──────────────────────────────────────────────────────────────────────────┤
│ 4. CONTROLLER                                                            │
│    File: auth.controller.ts                                              │
│    Method: login()                                                       │
│    Calls: authService.validateUser(email, password)                      │
├──────────────────────────────────────────────────────────────────────────┤
│ 5. SERVICE - Validate User                                               │
│    File: auth.service.ts → validateUser()                                │
│    File: users.service.ts → findByEmail() (loads user + roles)           │
│    File: user.entity.ts → User table queried                             │
│    Action: bcrypt.compare(password, hashedPassword)                      │
│    Check: user.status === ACTIVE                                         │
├──────────────────────────────────────────────────────────────────────────┤
│ 6. SERVICE - Generate Tokens                                             │
│    File: auth.service.ts → login()                                       │
│    Creates JWT payload: { sub, email, roles, tenantId }                  │
│    Signs access token (15 min) with JWT_SECRET                           │
│    Signs refresh token (7 days) with JWT_REFRESH_SECRET                  │
│    File: refresh-token.entity.ts → Saves refresh token to database       │
├──────────────────────────────────────────────────────────────────────────┤
│ 7. INTERCEPTOR                                                           │
│    File: transform.interceptor.ts                                        │
│    Wraps response: { success: true, data: { accessToken, ... } }         │
├──────────────────────────────────────────────────────────────────────────┤
│ 8. RESPONSE                                                              │
│    {                                                                     │
│      "success": true,                                                    │
│      "data": {                                                           │
│        "accessToken": "eyJhbG...",                                       │
│        "refreshToken": "eyJhbG...",                                      │
│        "user": { id, email, roles: ["Super Admin"] }                     │
│      }                                                                   │
│    }                                                                     │
└──────────────────────────────────────────────────────────────────────────┘
```

#### 2. Create New Tenant (Super Admin Only)

**Endpoint:** `POST /tenants`  
**Requires:** Super Admin access token

```
Request Headers:
{
  "Authorization": "Bearer <access_token>"
}

Request Body:
{
  "name": "FitLife Gym",
  "subdomain": "fitlife",
  "adminEmail": "owner@fitlife.com",
  "adminPassword": "SecurePass123!",
  "adminFirstName": "John",
  "adminLastName": "Doe",
  "planName": "Premium"
}
```

**Flow:**

```
┌──────────────────────────────────────────────────────────────────────────┐
│ 1. REQUEST ARRIVES                                                       │
│    POST /tenants                                                         │
│    Headers: Authorization: Bearer <token>                                │
├──────────────────────────────────────────────────────────────────────────┤
│ 2. MIDDLEWARE LAYER                                                      │
│    File: correlation-id.middleware.ts → Adds request ID                  │
│    File: logger.middleware.ts → Logs request                             │
│    File: tenant-context.middleware.ts → Sets tenant context              │
├──────────────────────────────────────────────────────────────────────────┤
│ 3. GUARD 1: JWT Authentication                                           │
│    File: jwt-auth.guard.ts → Checks if route is @Public() (no)           │
│    File: jwt.strategy.ts → Extracts & validates JWT from header          │
│    - Verifies signature with JWT_SECRET                                  │
│    - Checks token not expired                                            │
│    - Loads user from database with roles                                 │
│    - Attaches user to request: req.user                                  │
├──────────────────────────────────────────────────────────────────────────┤
│ 4. GUARD 2: Roles Check                                                  │
│    File: roles.guard.ts                                                  │
│    Reads: @Roles(RoleLevel.SUPER_ADMIN) from controller                  │
│    User role level: 0 (SUPER_ADMIN)                                      │
│    Required: 0 (SUPER_ADMIN)                                             │
│    Check: 0 <= 0 ✓ ALLOWED                                               │
├──────────────────────────────────────────────────────────────────────────┤
│ 5. VALIDATION                                                            │
│    File: create-tenant.dto.ts                                            │
│    Validates: name, subdomain, admin credentials, planName enum          │
├──────────────────────────────────────────────────────────────────────────┤
│ 6. CONTROLLER                                                            │
│    File: tenants.controller.ts                                           │
│    Method: create()                                                      │
│    Calls: tenantsService.createTenant(dto)                               │
├──────────────────────────────────────────────────────────────────────────┤
│ 7. SERVICE - Transaction (All or Nothing)                                │
│    File: tenants.service.ts → createTenant()                             │
│                                                                          │
│    Step 7a: Find Plan                                                    │
│    File: plan.entity.ts → Find by planName (e.g., "Premium")             │
│                                                                          │
│    Step 7b: Create Tenant                                                │
│    File: tenant.entity.ts → INSERT tenant record                         │
│    Sets: name, subdomain, subscriptionId, dates, status=ACTIVE           │
│                                                                          │
│    Step 7c: Create Business Admin Role                                   │
│    File: role.entity.ts → INSERT role for this tenant                    │
│    Sets: name="Business Admin", level=1, tenantId                        │
│                                                                          │
│    Step 7d: Create Business Admin User                                   │
│    File: user.entity.ts → INSERT user record                             │
│    Password hashed with bcrypt (10 rounds)                               │
│    Links: tenantId, roleId                                               │
│                                                                          │
│    COMMIT TRANSACTION (or ROLLBACK if any step fails)                    │
├──────────────────────────────────────────────────────────────────────────┤
│ 8. INTERCEPTOR                                                           │
│    File: transform.interceptor.ts                                        │
│    Wraps response in standard format                                     │
├──────────────────────────────────────────────────────────────────────────┤
│ 9. RESPONSE                                                              │
│    {                                                                     │
│      "success": true,                                                    │
│      "data": {                                                           │
│        "tenant": { id, name, subdomain, ... },                           │
│        "admin": { id, email, firstName, lastName, ... }                  │
│      }                                                                   │
│    }                                                                     │
└──────────────────────────────────────────────────────────────────────────┘
```

### 🏢 BUSINESS ADMIN (Tenant) Flows

#### 1. Login as Business Admin

**Endpoint:** `POST /auth/login`  
**No authentication required**

```
Request Body:
{
  "email": "owner@fitlife.com",
  "password": "SecurePass123!"
}
```

**Flow:** Same as Super Admin login, but:
- User has `tenantId` (linked to their gym)
- User has `BUSINESS_ADMIN` role (level 1)
- JWT payload includes `tenantId: "<gym-uuid>"`

```
Response includes:
{
  "user": {
    "id": "...",
    "email": "owner@fitlife.com",
    "tenantId": "<fitlife-gym-uuid>",
    "roles": [{ "name": "Business Admin", "level": 1 }]
  }
}
```

#### 2. Refresh Access Token

**Endpoint:** `POST /auth/refresh`  
**Requires:** Access token in header + Refresh token in body

```
Headers:
{
  "Authorization": "Bearer <access_token>"
}

Body:
{
  "refreshToken": "<refresh_token>"
}
```

**Flow:**

```
┌──────────────────────────────────────────────────────────────────────────┐
│ 1. REQUEST ARRIVES                                                       │
│    POST /auth/refresh                                                    │
├──────────────────────────────────────────────────────────────────────────┤
│ 2. GUARD: JWT Refresh Strategy                                           │
│    File: jwt-refresh.strategy.ts                                         │
│    Validates refresh token with JWT_REFRESH_SECRET                       │
│    Loads user from database                                              │
├──────────────────────────────────────────────────────────────────────────┤
│ 3. SERVICE                                                               │
│    File: auth.service.ts → refreshTokens()                               │
│                                                                          │
│    Step 3a: Find token in database                                       │
│    File: refresh-token.entity.ts                                         │
│    Check: token exists, not revoked, not expired                         │
│                                                                          │
│    Step 3b: SLIDING SESSION                                              │
│    Extend expiresAt by 7 days from NOW                                   │
│    Save updated token to database                                        │
│                                                                          │
│    Step 3c: Generate new access token                                    │
│    Same payload, fresh 15-minute expiration                              │
├──────────────────────────────────────────────────────────────────────────┤
│ 4. RESPONSE                                                              │
│    {                                                                     │
│      "accessToken": "<new_access_token>",                                │
│      "refreshToken": "<same_refresh_token>",  // Extended, not rotated   │
│      "user": { ... }                                                     │
│    }                                                                     │
└──────────────────────────────────────────────────────────────────────────┘
```

#### 3. Logout

**Endpoint:** `POST /auth/logout`  
**Requires:** Access token

```
Headers:
{
  "Authorization": "Bearer <access_token>"
}
```

**Flow:**

```
┌──────────────────────────────────────────────────────────────────────────┐
│ 1. GUARD: JWT Authentication                                             │
│    File: jwt-auth.guard.ts → Validates access token                      │
├──────────────────────────────────────────────────────────────────────────┤
│ 2. SERVICE                                                               │
│    File: auth.service.ts → logout()                                      │
│    Revokes ALL refresh tokens for this user                              │
│    Sets: isRevoked=true, revokedAt=now()                                 │
├──────────────────────────────────────────────────────────────────────────┤
│ 3. RESPONSE                                                              │
│    { "message": "Logged out successfully" }                              │
│                                                                          │
│    Note: Access token still valid until it expires (15 min)              │
│    But refresh token is revoked, so no new tokens can be issued          │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 🗄️ Database Schema

### Entity Relationships

```
                                 ┌───────────────┐
                                 │     Plan      │
                                 │───────────────│
                                 │ id            │
                                 │ name          │
                                 │ price         │
                                 │ features[]    │
                                 └───────┬───────┘
                                         │
                                         │ 1:N
                                         ▼
┌───────────────┐  1:N   ┌───────────────┐  1:N   ┌───────────────┐
│  Permission   │◄──────►│     Role      │◄──────►│     User      │
│───────────────│  M:N   │───────────────│  M:N   │───────────────│
│ id            │        │ id            │        │ id            │
│ name          │        │ name          │        │ email         │
│ resource      │        │ level         │        │ password      │
│ action        │        │ tenantId?     │        │ tenantId?     │
└───────────────┘        └───────┬───────┘        │ status        │
                                 │                └───────┬───────┘
                                 │                        │
                                 │ N:1                    │ N:1
                                 ▼                        ▼
                         ┌───────────────┐        ┌───────────────┐
                         │    Tenant     │◄───────│ RefreshToken  │
                         │───────────────│  1:N   │───────────────│
                         │ id            │        │ id            │
                         │ name          │        │ token         │
                         │ subdomain     │        │ userId        │
                         │ status        │        │ tenantId      │
                         │ subscription  │        │ expiresAt     │
                         └───────────────┘        │ isRevoked     │
                                                  └───────────────┘
```

### Key Relationships Explained

| Relationship | Explanation |
|-------------|-------------|
| User → Tenant | Each user belongs to one tenant (or null for Super Admin) |
| User ↔ Role | Many-to-many: Users can have multiple roles |
| Role → Tenant | Each role belongs to a tenant (or null for system roles) |
| Role ↔ Permission | Many-to-many: Roles have multiple permissions |
| Tenant → Plan | Each tenant has one subscription plan |
| User → RefreshToken | One user can have multiple refresh tokens (different devices) |

---

## 🚀 Quick Start Commands

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database credentials

# Run migrations
npm run migration:run

# Start development server
npm run start:dev

# Access Swagger docs
# Open: http://localhost:3000/api

# Default Super Admin credentials
# Email: admin@system.com
# Password: abc123##
```

---

## 📝 Summary

This boilerplate provides:

1. **Secure Authentication** - JWT with access/refresh tokens and sliding sessions
2. **Multi-Tenancy** - Complete data isolation between businesses
3. **RBAC** - Flexible role and permission system
4. **Subscription Plans** - Ready for monetization
5. **Clean Architecture** - Modular, testable, scalable

All wrapped in a beginner-friendly structure with clear separation of concerns!

---

*Generated for MS-SAAS-Boilerplate - A Multi-Tenant SaaS Backend*
