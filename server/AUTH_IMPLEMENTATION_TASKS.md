# 🔐 Authentication & Authorization Implementation Tasks

## 📋 Overview
This document breaks down the implementation of a complete User and Authentication/Authorization system for the Multi-Tenant SaaS Backend Template following industry standards and the architecture defined in Agent.md.

---

## 🎯 Phase 1: Foundation & Setup

### Task 1.1: Install Required Dependencies
**Description:** Install all necessary packages for authentication, validation, and security.

**Packages to Install:**
```bash
# Core Authentication
npm install @nestjs/passport passport passport-jwt @nestjs/jwt bcrypt
npm install -D @types/passport-jwt @types/bcrypt

# Validation & Transformation
npm install class-validator class-transformer

# Security
npm install @nestjs/throttler helmet

# Swagger Documentation
npm install @nestjs/swagger swagger-ui-express

# Configuration
npm install @nestjs/config

# Database
npm install @nestjs/typeorm typeorm pg
```

**Acceptance Criteria:**
- All packages installed successfully
- No peer dependency warnings
- package.json updated with correct versions

---

### Task 1.2: Create Environment Configuration
**Description:** Set up environment variables and configuration modules.

**Files to Create:**
- `.env.example`
- `.env.development`
- `src/config/app.config.ts`
- `src/config/database.config.ts`
- `src/config/auth.config.ts`

**Environment Variables:**
```env
# Application
NODE_ENV=development
PORT=3000
API_PREFIX=api/v1

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=saas_boilerplate

# JWT
JWT_ACCESS_SECRET=your-super-secret-access-key-change-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production
JWT_ACCESS_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d

# Rate Limiting
RATE_LIMIT_TTL=60
RATE_LIMIT_MAX=100
AUTH_RATE_LIMIT_MAX=5

# Email (for future implementation)
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=
EMAIL_FROM=noreply@example.com

# Frontend URL (for email links)
FRONTEND_URL=http://localhost:3001
```

**Acceptance Criteria:**
- Environment files created with all necessary variables
- Configuration modules use @nestjs/config
- Type-safe configuration interfaces defined
- Configuration validated on app startup

---

## 🗄️ Phase 2: Database Schema & Entities

### Task 2.1: Create Base Entities
**Description:** Create reusable base entity classes for common fields.

**Files to Create:**
- `src/common/entities/base.entity.ts`
- `src/common/entities/tenant-scoped.entity.ts`

**Base Entity Fields:**
- `id` (UUID, primary key)
- `createdAt` (timestamp)
- `updatedAt` (timestamp)
- `deletedAt` (timestamp, for soft deletes)

**Tenant Scoped Entity Fields:**
- Extends Base Entity
- `tenantId` (UUID, indexed)
- `createdBy` (UUID, foreign key to User)
- `updatedBy` (UUID, foreign key to User)

**Acceptance Criteria:**
- Base entities created with proper decorators
- Soft delete enabled by default
- Timestamps auto-managed by TypeORM
- Proper indexes defined

---

### Task 2.2: Create Tenant Entity
**Description:** Create the Tenant (Business) entity for multi-tenancy.

**File to Create:**
- `src/modules/tenants/entities/tenant.entity.ts`

**Fields:**
- `id` (UUID, primary key)
- `name` (string, required)
- `subdomain` (string, unique, required)
- `email` (string, required)
- `phone` (string, optional)
- `address` (JSON, optional)
- `logo` (string, URL, optional)
- `status` (enum: ACTIVE, SUSPENDED, TRIAL)
- `subscriptionTier` (enum: FREE, BASIC, PREMIUM, ENTERPRISE)
- `subscriptionEndsAt` (timestamp, nullable)
- `settings` (JSON, for tenant-specific configurations)
- `createdAt`, `updatedAt`, `deletedAt`

**Acceptance Criteria:**
- Entity created following naming conventions
- Proper TypeORM decorators applied
- Unique constraint on subdomain
- Index on status and subscriptionTier

---

### Task 2.3: Create User Entity
**Description:** Create the User entity with multi-tenant support.

**File to Create:**
- `src/modules/users/entities/user.entity.ts`

**Fields:**
- Extends `TenantScopedEntity`
- `email` (string, unique per tenant, required)
- `password` (string, hashed, required)
- `firstName` (string, required)
- `lastName` (string, required)
- `phone` (string, optional)
- `avatar` (string, URL, optional)
- `status` (enum: ACTIVE, INACTIVE, SUSPENDED, PENDING_VERIFICATION)
- `emailVerified` (boolean, default false)
- `emailVerifiedAt` (timestamp, nullable)
- `lastLoginAt` (timestamp, nullable)
- `failedLoginAttempts` (number, default 0)
- `lockedUntil` (timestamp, nullable, for account lockout)
- `passwordChangedAt` (timestamp, nullable)
- `tenantId` (UUID, foreign key to Tenant)

**Relations:**
- Many-to-One with Tenant
- Many-to-Many with Roles

**Acceptance Criteria:**
- Entity created with proper relationships
- Composite unique index on (email, tenantId)
- Index on status and emailVerified
- Password field excluded from select by default

---

### Task 2.4: Create Role & Permission Entities
**Description:** Create RBAC (Role-Based Access Control) entities.

**Files to Create:**
- `src/modules/rbac/entities/role.entity.ts`
- `src/modules/rbac/entities/permission.entity.ts`

**Role Entity Fields:**
- Extends `TenantScopedEntity`
- `name` (string, required)
- `slug` (string, unique per tenant, required)
- `description` (string, optional)
- `isSystemRole` (boolean, default false) - for Super Admin roles
- `level` (enum: SUPER_ADMIN, BUSINESS_ADMIN, STAFF)

**Permission Entity Fields:**
- `id` (UUID, primary key)
- `name` (string, required)
- `slug` (string, unique, required) - e.g., "users.create", "users.read"
- `resource` (string, required) - e.g., "users", "tenants"
- `action` (string, required) - e.g., "create", "read", "update", "delete"
- `description` (string, optional)
- `createdAt`, `updatedAt`

**Relations:**
- Many-to-Many between Role and Permission
- Many-to-Many between User and Role

**Acceptance Criteria:**
- Entities created with proper relationships
- Junction tables for many-to-many relationships
- Composite unique constraint on (resource, action) for permissions
- Proper indexes for performance

---

### Task 2.5: Create Refresh Token Entity
**Description:** Create entity to store refresh tokens for revocation capability.

**File to Create:**
- `src/modules/auth/entities/refresh-token.entity.ts`

**Fields:**
- `id` (UUID, primary key)
- `token` (string, hashed, unique, required)
- `userId` (UUID, foreign key to User)
- `tenantId` (UUID, foreign key to Tenant)
- `expiresAt` (timestamp, required)
- `isRevoked` (boolean, default false)
- `revokedAt` (timestamp, nullable)
- `ipAddress` (string, optional)
- `userAgent` (string, optional)
- `createdAt`, `updatedAt`

**Relations:**
- Many-to-One with User
- Many-to-One with Tenant

**Acceptance Criteria:**
- Entity created with proper relationships
- Index on token, userId, and expiresAt
- Index on isRevoked for quick filtering

---

### Task 2.6: Create Database Migrations
**Description:** Generate TypeORM migrations for all entities.

**Commands to Run:**
```bash
npm run typeorm migration:generate -- src/database/migrations/CreateInitialSchema
npm run typeorm migration:run
```

**Acceptance Criteria:**
- Migration files generated successfully
- Migrations run without errors
- All tables created with proper constraints
- Foreign keys and indexes applied correctly
- Can rollback migrations successfully

---

## 🔧 Phase 3: Common Infrastructure

### Task 3.1: Create Common Constants
**Description:** Define application-wide constants and enums.

**Files to Create:**
- `src/common/constants/user-status.enum.ts`
- `src/common/constants/tenant-status.enum.ts`
- `src/common/constants/role-level.enum.ts`
- `src/common/constants/error-codes.ts`

**Enums to Define:**
```typescript
// User Status
ACTIVE, INACTIVE, SUSPENDED, PENDING_VERIFICATION

// Tenant Status
ACTIVE, SUSPENDED, TRIAL

// Role Level
SUPER_ADMIN, BUSINESS_ADMIN, STAFF

// Error Codes
AUTH_1001: 'Invalid credentials'
AUTH_1002: 'Account locked'
AUTH_1003: 'Email not verified'
// ... etc
```

**Acceptance Criteria:**
- All enums defined as TypeScript enums
- Error codes categorized (1xxx: Auth, 2xxx: Authz, etc.)
- Constants exported from index files

---

### Task 3.2: Create Custom Decorators
**Description:** Create reusable decorators for authentication and authorization.

**Files to Create:**
- `src/common/decorators/current-user.decorator.ts`
- `src/common/decorators/current-tenant.decorator.ts`
- `src/common/decorators/roles.decorator.ts`
- `src/common/decorators/permissions.decorator.ts`
- `src/common/decorators/public.decorator.ts`
- `src/common/decorators/api-auth.decorator.ts` (Swagger)

**Decorators to Implement:**
- `@CurrentUser()` - Extract user from request
- `@CurrentTenant()` - Extract tenantId from request
- `@Roles(...roles)` - Specify required roles
- `@Permissions(...permissions)` - Specify required permissions
- `@Public()` - Mark routes as public (skip auth)
- `@ApiAuth()` - Add Swagger auth documentation

**Acceptance Criteria:**
- Decorators work with NestJS request pipeline
- Type-safe decorator implementations
- Proper JSDoc documentation

---

### Task 3.3: Create Base DTOs
**Description:** Create reusable base DTOs for common patterns.

**Files to Create:**
- `src/common/dto/pagination.dto.ts`
- `src/common/dto/base-query.dto.ts`
- `src/common/dto/base-response.dto.ts`

**Base DTOs:**
```typescript
// Pagination DTO
page, limit, sortBy, sortOrder

// Base Query DTO
search, filters, includes

// Base Response DTO
success, data, message, meta, timestamp, requestId
```

**Acceptance Criteria:**
- DTOs use class-validator decorators
- Default values specified where appropriate
- Transform decorators for type conversion
- JSDoc documentation

---

### Task 3.4: Create Middleware
**Description:** Create middleware for tenant context and logging.

**Files to Create:**
- `src/common/middleware/tenant-context.middleware.ts`
- `src/common/middleware/logger.middleware.ts`
- `src/common/middleware/correlation-id.middleware.ts`

**Tenant Context Middleware:**
- Extract `tenantId` from JWT token
- Store in request object and async context
- Validate tenant exists and is active

**Logger Middleware:**
- Log all incoming requests
- Include correlation ID, tenant ID, user ID
- Log response time

**Correlation ID Middleware:**
- Generate unique ID for each request
- Add to response headers
- Use in all logs

**Acceptance Criteria:**
- Middleware applied globally in correct order
- Async context properly maintained
- No performance impact on requests

---

### Task 3.5: Create Guards
**Description:** Create authentication and authorization guards.

**Files to Create:**
- `src/common/guards/jwt-auth.guard.ts`
- `src/common/guards/roles.guard.ts`
- `src/common/guards/permissions.guard.ts`
- `src/common/guards/tenant.guard.ts`

**JWT Auth Guard:**
- Validate access token
- Extract user and tenant from token
- Check if user is active
- Skip if route marked as @Public()

**Roles Guard:**
- Check if user has required role level
- Read from @Roles() decorator
- Allow Super Admin to bypass

**Permissions Guard:**
- Check if user has required permissions
- Read from @Permissions() decorator
- Allow Super Admin to bypass

**Tenant Guard:**
- Verify user belongs to tenant
- Prevent cross-tenant access
- Skip for Super Admin operations

**Acceptance Criteria:**
- Guards work in correct order
- Proper error messages for authorization failures
- Super Admin bypass logic implemented
- Guards respect @Public() decorator

---

### Task 3.6: Create Exception Filters
**Description:** Create global exception filter for consistent error responses.

**Files to Create:**
- `src/common/filters/http-exception.filter.ts`
- `src/common/filters/all-exceptions.filter.ts`

**Exception Filter Features:**
- Catch all HTTP exceptions
- Format error responses consistently
- Include error code, message, timestamp, requestId
- Log errors with context
- Hide stack traces in production
- Map TypeORM errors to proper HTTP status

**Acceptance Criteria:**
- All errors return consistent format
- Sensitive information not exposed
- Proper HTTP status codes used
- Errors logged with full context

---

### Task 3.7: Create Interceptors
**Description:** Create interceptors for logging, transformation, and timeout.

**Files to Create:**
- `src/common/interceptors/logging.interceptor.ts`
- `src/common/interceptors/transform.interceptor.ts`
- `src/common/interceptors/timeout.interceptor.ts`

**Logging Interceptor:**
- Log request start and completion
- Calculate and log response time
- Include correlation ID and user context

**Transform Interceptor:**
- Wrap all responses in standard format
- Add meta information (timestamp, requestId)
- Handle pagination metadata

**Timeout Interceptor:**
- Set 30-second timeout for all requests
- Throw TimeoutException if exceeded

**Acceptance Criteria:**
- Interceptors applied globally
- Response format consistent across all endpoints
- Proper error handling in interceptors

---

### Task 3.8: Create Validation Pipes
**Description:** Configure global validation pipe with proper settings.

**File to Update:**
- `src/main.ts`

**Configuration:**
```typescript
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: {
      enableImplicitConversion: true,
    },
  }),
);
```

**Acceptance Criteria:**
- Validation pipe applied globally
- Unknown properties stripped from requests
- Automatic type transformation enabled
- Validation errors formatted properly

---

## 🔐 Phase 4: Authentication Module & Super Admin Seeding

### Task 4.1: Create Auth Module Structure
**Description:** Set up the authentication module with all necessary files.

**Command to Run:**
```bash
nest g module modules/auth
nest g controller modules/auth
nest g service modules/auth
```

**Files to Create:**
- `src/modules/auth/auth.module.ts`
- `src/modules/auth/auth.controller.ts`
- `src/modules/auth/auth.service.ts`
- `src/modules/auth/strategies/jwt.strategy.ts`
- `src/modules/auth/strategies/jwt-refresh.strategy.ts`

**Acceptance Criteria:**
- Module structure follows project conventions
- Files created via NestJS CLI
- Module properly imported in app.module.ts

### Task 4.2: Create Auth DTOs
**Description:** Create all DTOs for authentication endpoints.

**Files to Create:**
- `src/modules/auth/dto/login.dto.ts`
- `src/modules/auth/dto/refresh-token.dto.ts`
- `src/modules/auth/dto/auth-response.dto.ts`

**Acceptance Criteria:**
- All DTOs have class-validator decorators
- Swagger decorators for documentation

### Task 4.3: Implement JWT Strategy
**Description:** Configure Passport JWT strategy for access tokens.

**File to Create:**
- `src/modules/auth/strategies/jwt.strategy.ts`

**Strategy Configuration:**
- Extract JWT from Authorization header (Bearer token)
- Verify token with JWT_ACCESS_SECRET
- Validate user exists and is active
- Attach user and tenant to request

**Acceptance Criteria:**
- Strategy properly validates tokens
- User information attached to request

### Task 4.4: Implement Login Endpoint
**Description:** Authenticate user and issue tokens.

**Endpoint:** `POST /api/v1/auth/login`

**Flow:**
1. Validate input (LoginDto)
2. Find user by email
3. Verify password
4. Generate access token (15 min expiry)
5. Generate refresh token (7 days expiry)
6. Save refresh token to database (hashed)
7. Return tokens and user info

**Acceptance Criteria:**
- Correct credentials return valid tokens
- Wrong credentials handled securely
- Tokens include proper payload

### Task 4.5: Implement Logout Endpoint
**Description:** Revoke current refresh token.

**Endpoint:** `POST /api/v1/auth/logout`

**Flow:**
1. Authenticate request (JWT guard)
2. Extract refresh token from request
3. Find token in database
4. Mark token as revoked
5. Return success message

**Acceptance Criteria:**
- Refresh token revoked in database
- User logged out successfully

### Task 4.6: Seed Super Admin
**Description:** Create a seed script to insert the Super Admin user and role.

**File to Create:**
- `src/database/seeds/super-admin.seed.ts`

**Data to Seed:**
1. **System Tenant**: Create a "System" tenant (or use a specific UUID).
2. **Super Admin Role**: Create `SUPER_ADMIN` role.
3. **Super Admin User**: Create user with email `admin@saas.com` and password `SuperAdmin123!`.
4. **Assign Role**: Assign `SUPER_ADMIN` role to the user.

**Acceptance Criteria:**
- Script runs successfully
- Super Admin can login via `POST /api/v1/auth/login`

---

## 💳 Phase 5: Subscription Plans

### Task 5.1: Create Subscription Plan Entity
**Description:** Create entity to store subscription plans.

**File to Create:**
- `src/modules/subscriptions/entities/plan.entity.ts`

**Fields:**
- `id` (UUID)
- `name` (string) - e.g., "Basic", "Premium"
- `price` (decimal)
- `duration` (enum: MONTHLY, YEARLY)
- `features` (JSON) - List of features
- `isActive` (boolean)

**Acceptance Criteria:**
- Entity created with TypeORM decorators

### Task 5.2: Seed Subscription Plans
**Description:** Insert default subscription plans.

**File to Create:**
- `src/database/seeds/plans.seed.ts`

**Plans to Seed:**
1. **Basic**: $29/month
2. **Premium**: $99/month
3. **Enterprise**: $299/month

**Acceptance Criteria:**
- Plans inserted into database

---

## 🏢 Phase 6: Tenant Management (Business Onboarding)

### Task 6.1: Implement Tenant Service
**Description:** Service to handle tenant creation and onboarding.

**File to Update:**
- `src/modules/tenants/tenants.service.ts`

**Method:** `createTenant(createTenantDto)`

**Logic:**
1. Create Tenant record.
2. Create "Business Admin" Role for this tenant.
3. Create User (Business Admin) with default password `abc123##`.
4. Assign "Business Admin" role to the user.
5. Assign selected Plan to the Tenant.

### Task 6.2: Implement Create Tenant Endpoint
**Description:** Endpoint for Super Admin to onboard new businesses.

**Endpoint:** `POST /api/v1/tenants`

**Input (DTO):**
- `name`: Business Name
- `subdomain`: Subdomain
- `email`: Admin Email
- `planId`: Selected Plan UUID

**Acceptance Criteria:**
- Only Super Admin can access
- Tenant created
- User created with default password
- Plan assigned

### Task 6.3: Business Login Verification
**Description:** Verify that the new business admin can login.

**Test:**
- Use `POST /api/v1/auth/login` with the new business email and `abc123##`.
- Verify login success.

---

## 🧪 Phase 7: Testing & Verification

### Task 7.1: Swagger Verification
**Description:** Test the entire flow using Swagger UI.

**Flow to Test:**
1. Login as Super Admin.
2. Create a new Tenant (Business) with a Plan.
3. Logout.
4. Login as the new Business Admin (using default password).
5. Verify access.

**Acceptance Criteria:**
- All endpoints work as expected in Swagger.
