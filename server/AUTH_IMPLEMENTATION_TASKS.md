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

## 🔐 Phase 4: Authentication Module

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

---

### Task 4.2: Create Auth DTOs
**Description:** Create all DTOs for authentication endpoints.

**Files to Create:**
- `src/modules/auth/dto/signup.dto.ts`
- `src/modules/auth/dto/login.dto.ts`
- `src/modules/auth/dto/refresh-token.dto.ts`
- `src/modules/auth/dto/forgot-password.dto.ts`
- `src/modules/auth/dto/reset-password.dto.ts`
- `src/modules/auth/dto/verify-email.dto.ts`
- `src/modules/auth/dto/change-password.dto.ts`
- `src/modules/auth/dto/auth-response.dto.ts`

**Validation Rules:**
- Email: valid email format, lowercase
- Password: min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
- Strong validation on all inputs

**Acceptance Criteria:**
- All DTOs have class-validator decorators
- Custom validators for password strength
- Proper error messages for each validation
- Swagger decorators for documentation

---

### Task 4.3: Implement JWT Strategy
**Description:** Configure Passport JWT strategy for access tokens.

**File to Create:**
- `src/modules/auth/strategies/jwt.strategy.ts`

**Strategy Configuration:**
- Extract JWT from Authorization header (Bearer token)
- Verify token with JWT_ACCESS_SECRET
- Validate user exists and is active
- Attach user and tenant to request

**Payload Structure:**
```typescript
{
  sub: userId,
  email: user.email,
  tenantId: user.tenantId,
  roles: user.roles,
  permissions: user.permissions,
  iat: timestamp,
  exp: timestamp
}
```

**Acceptance Criteria:**
- Strategy properly validates tokens
- User information attached to request
- Invalid tokens rejected with proper error
- Expired tokens handled correctly

---

### Task 4.4: Implement Refresh Token Strategy
**Description:** Configure Passport JWT strategy for refresh tokens.

**File to Create:**
- `src/modules/auth/strategies/jwt-refresh.strategy.ts`

**Strategy Configuration:**
- Extract JWT from request body
- Verify token with JWT_REFRESH_SECRET
- Check token exists in database and not revoked
- Validate user exists and is active

**Acceptance Criteria:**
- Refresh strategy separate from access strategy
- Database lookup for token validation
- Revoked tokens rejected
- Proper error messages

---

### Task 4.5: Implement Signup Endpoint
**Description:** Create user registration with email verification.

**Endpoint:** `POST /api/v1/auth/signup`

**Flow:**
1. Validate input (SignupDto)
2. Check if tenant exists (if tenantId provided) or create new tenant
3. Check if email already exists for tenant
4. Hash password (bcrypt, 10 rounds)
5. Create user with PENDING_VERIFICATION status
6. Generate email verification token (JWT, 24h expiry)
7. Send verification email (queue for async processing)
8. Return success message (don't auto-login)

**Response:**
```json
{
  "success": true,
  "message": "Registration successful. Please verify your email.",
  "data": {
    "userId": "uuid",
    "email": "user@example.com",
    "emailSent": true
  }
}
```

**Acceptance Criteria:**
- User created in database
- Password hashed correctly
- Email verification token generated
- Duplicate email prevented per tenant
- Proper error handling
- Rate limited (5 requests per 15 min per IP)

---

### Task 4.6: Implement Email Verification Endpoint
**Description:** Verify user email with token.

**Endpoint:** `POST /api/v1/auth/verify-email`

**Flow:**
1. Validate verification token
2. Extract userId from token
3. Check if user exists and not already verified
4. Update user: emailVerified = true, emailVerifiedAt = now, status = ACTIVE
5. Auto-assign default role (Staff) for the tenant
6. Return success message

**Response:**
```json
{
  "success": true,
  "message": "Email verified successfully. You can now login.",
  "data": {
    "emailVerified": true
  }
}
```

**Acceptance Criteria:**
- Token validated correctly
- User status updated to ACTIVE
- Expired tokens rejected
- Already verified emails handled gracefully
- Default role assigned

---

### Task 4.7: Implement Login Endpoint
**Description:** Authenticate user and issue tokens.

**Endpoint:** `POST /api/v1/auth/login`

**Flow:**
1. Validate input (LoginDto)
2. Find user by email and tenantId
3. Check if account is locked (failed login attempts)
4. Verify password
5. Check if email is verified
6. Check if user status is ACTIVE
7. Generate access token (15 min expiry)
8. Generate refresh token (7 days expiry)
9. Save refresh token to database (hashed)
10. Update lastLoginAt and reset failedLoginAttempts
11. Return tokens and user info

**Response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "jwt-access-token",
    "refreshToken": "jwt-refresh-token",
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "roles": ["STAFF"],
      "permissions": ["users.read"]
    }
  }
}
```

**Security Features:**
- Lock account after 5 failed attempts (30 min lockout)
- Increment failed attempts on wrong password
- Rate limiting: 5 requests per 15 min per IP

**Acceptance Criteria:**
- Correct credentials return valid tokens
- Wrong credentials handled securely
- Account lockout works correctly
- Email verification enforced
- Tokens include proper payload
- Refresh token stored in database
- Rate limiting applied

---

### Task 4.8: Implement Refresh Token Endpoint
**Description:** Issue new access token using refresh token.

**Endpoint:** `POST /api/v1/auth/refresh`

**Flow:**
1. Validate refresh token from request
2. Verify token signature
3. Check if token exists in database and not revoked
4. Check if token not expired
5. Validate user still exists and is active
6. Generate new access token
7. Optionally rotate refresh token (security best practice)
8. Return new tokens

**Response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "new-jwt-access-token",
    "refreshToken": "new-jwt-refresh-token" // if rotation enabled
  }
}
```

**Acceptance Criteria:**
- Valid refresh token returns new access token
- Revoked tokens rejected
- Expired tokens rejected
- Token rotation implemented (optional)
- Old refresh token revoked after use (if rotation enabled)

---

### Task 4.9: Implement Logout Endpoint
**Description:** Revoke current refresh token.

**Endpoint:** `POST /api/v1/auth/logout`

**Flow:**
1. Authenticate request (JWT guard)
2. Extract refresh token from request
3. Find token in database
4. Mark token as revoked
5. Return success message

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

**Acceptance Criteria:**
- Refresh token revoked in database
- User logged out successfully
- Protected endpoint (requires auth)

---

### Task 4.10: Implement Logout All Sessions Endpoint
**Description:** Revoke all refresh tokens for user.

**Endpoint:** `POST /api/v1/auth/logout-all`

**Flow:**
1. Authenticate request (JWT guard)
2. Extract userId from token
3. Find all active refresh tokens for user
4. Mark all tokens as revoked
5. Return success message with count

**Response:**
```json
{
  "success": true,
  "message": "Logged out from all devices",
  "data": {
    "sessionsRevoked": 5
  }
}
```

**Acceptance Criteria:**
- All user's refresh tokens revoked
- Works across all devices
- Protected endpoint (requires auth)
- Returns count of revoked sessions

---

### Task 4.11: Implement Forgot Password Endpoint
**Description:** Send password reset email.

**Endpoint:** `POST /api/v1/auth/forgot-password`

**Flow:**
1. Validate email input
2. Find user by email and tenantId
3. Generate password reset token (JWT, 1h expiry)
4. Store token hash in database
5. Send password reset email with link
6. Return success message (don't reveal if email exists)

**Response:**
```json
{
  "success": true,
  "message": "If the email exists, a password reset link has been sent."
}
```

**Security Features:**
- Don't reveal if email exists (prevent enumeration)
- Rate limiting: 3 requests per hour per IP
- Token expires in 1 hour
- One-time use token

**Acceptance Criteria:**
- Reset email sent successfully
- Token generated and stored
- Same response for existing and non-existing emails
- Rate limiting applied
- Link includes token and redirects to frontend

---

### Task 4.12: Implement Reset Password Endpoint
**Description:** Reset password using token.

**Endpoint:** `POST /api/v1/auth/reset-password`

**Flow:**
1. Validate token and new password
2. Verify token not expired
3. Check token not already used
4. Extract userId from token
5. Hash new password
6. Update user password
7. Mark token as used
8. Update passwordChangedAt timestamp
9. Revoke all refresh tokens (force re-login)
10. Send confirmation email
11. Return success message

**Response:**
```json
{
  "success": true,
  "message": "Password reset successfully. Please login with your new password."
}
```

**Acceptance Criteria:**
- Password updated successfully
- Token validated correctly
- One-time use enforced
- All sessions invalidated
- Confirmation email sent
- Strong password validation

---

### Task 4.13: Implement Change Password Endpoint
**Description:** Change password for authenticated user.

**Endpoint:** `POST /api/v1/auth/change-password`

**Flow:**
1. Authenticate request (JWT guard)
2. Validate old password and new password
3. Verify old password is correct
4. Check new password different from old
5. Hash new password
6. Update user password
7. Update passwordChangedAt timestamp
8. Optionally revoke other sessions (keep current)
9. Send confirmation email
10. Return success message

**Response:**
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

**Acceptance Criteria:**
- Old password verified
- New password validated
- Protected endpoint (requires auth)
- Other sessions optionally revoked
- Confirmation email sent

---

### Task 4.14: Implement Get Current User Endpoint
**Description:** Get authenticated user's profile.

**Endpoint:** `GET /api/v1/auth/me`

**Flow:**
1. Authenticate request (JWT guard)
2. Extract userId from token
3. Fetch user with roles and permissions
4. Return user profile (exclude password)

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "phone": "+1234567890",
    "avatar": "https://...",
    "status": "ACTIVE",
    "emailVerified": true,
    "tenantId": "uuid",
    "tenant": {
      "id": "uuid",
      "name": "Acme Corp",
      "subdomain": "acme"
    },
    "roles": [
      {
        "id": "uuid",
        "name": "Staff",
        "level": "STAFF"
      }
    ],
    "permissions": ["users.read", "users.create"]
  }
}
```

**Acceptance Criteria:**
- Protected endpoint (requires auth)
- Returns full user profile
- Includes roles and permissions
- Password field excluded
- Tenant information included

---

## 👥 Phase 5: Users Module

### Task 5.1: Create Users Module Structure
**Description:** Set up the users management module.

**Commands to Run:**
```bash
nest g module modules/users
nest g controller modules/users
nest g service modules/users
```

**Files to Create:**
- `src/modules/users/users.module.ts`
- `src/modules/users/users.controller.ts`
- `src/modules/users/users.service.ts`
- `src/modules/users/users.repository.ts` (optional)

**Acceptance Criteria:**
- Module structure created
- Module imported in app.module.ts
- Proper imports configured

---

### Task 5.2: Create User DTOs
**Description:** Create DTOs for user management endpoints.

**Files to Create:**
- `src/modules/users/dto/create-user.dto.ts`
- `src/modules/users/dto/update-user.dto.ts`
- `src/modules/users/dto/query-users.dto.ts`
- `src/modules/users/dto/user-response.dto.ts`
- `src/modules/users/dto/assign-roles.dto.ts`

**Acceptance Criteria:**
- All DTOs have validation decorators
- Query DTO extends BaseQueryDto
- Response DTO excludes sensitive fields
- Swagger decorators added

---

### Task 5.3: Implement List Users Endpoint
**Description:** Get paginated list of users for tenant.

**Endpoint:** `GET /api/v1/users`

**Query Parameters:**
- page, limit (pagination)
- search (search in name, email)
- status (filter by status)
- role (filter by role)
- sortBy, sortOrder

**Flow:**
1. Authenticate request (JWT guard)
2. Check permission (users.read)
3. Extract tenantId from token
4. Build query with filters
5. Add tenant scope (WHERE tenantId = :tenantId)
6. Fetch users with pagination
7. Return paginated response

**Response:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "uuid",
        "email": "user@example.com",
        "firstName": "John",
        "lastName": "Doe",
        "status": "ACTIVE",
        "roles": ["STAFF"],
        "createdAt": "2025-01-01T00:00:00Z"
      }
    ],
    "meta": {
      "page": 1,
      "limit": 10,
      "totalItems": 50,
      "totalPages": 5
    }
  }
}
```

**Acceptance Criteria:**
- Protected endpoint (requires auth)
- Permission check applied (users.read)
- Tenant isolation enforced
- Pagination works correctly
- Search and filters work
- Password field excluded

---

### Task 5.4: Implement Get User by ID Endpoint
**Description:** Get single user details.

**Endpoint:** `GET /api/v1/users/:id`

**Flow:**
1. Authenticate request (JWT guard)
2. Check permission (users.read)
3. Extract tenantId from token
4. Fetch user by ID and tenantId
5. Return user with roles and permissions

**Acceptance Criteria:**
- Protected endpoint
- Permission check applied
- Tenant isolation enforced
- Returns 404 if not found or different tenant
- Includes roles and permissions

---

### Task 5.5: Implement Create User Endpoint
**Description:** Create new user (admin only).

**Endpoint:** `POST /api/v1/users`

**Flow:**
1. Authenticate request (JWT guard)
2. Check permission (users.create)
3. Validate input (CreateUserDto)
4. Extract tenantId from token
5. Check email not already exists for tenant
6. Hash password
7. Create user with provided status
8. Assign specified roles
9. Optionally send welcome email
10. Return created user

**Acceptance Criteria:**
- Protected endpoint
- Permission check applied (users.create)
- Tenant isolation enforced
- Duplicate email prevented
- Roles assigned correctly
- Password hashed

---

### Task 5.6: Implement Update User Endpoint
**Description:** Update existing user.

**Endpoint:** `PATCH /api/v1/users/:id`

**Flow:**
1. Authenticate request (JWT guard)
2. Check permission (users.update)
3. Validate input (UpdateUserDto)
4. Extract tenantId from token
5. Fetch user by ID and tenantId
6. Check if email changed and not duplicate
7. Update user fields
8. Update updatedBy field
9. Return updated user

**Acceptance Criteria:**
- Protected endpoint
- Permission check applied (users.update)
- Tenant isolation enforced
- Email uniqueness validated if changed
- Password not updatable via this endpoint
- Returns updated user

---

### Task 5.7: Implement Delete User Endpoint
**Description:** Soft delete user.

**Endpoint:** `DELETE /api/v1/users/:id`

**Flow:**
1. Authenticate request (JWT guard)
2. Check permission (users.delete)
3. Extract tenantId from token
4. Fetch user by ID and tenantId
5. Prevent self-deletion
6. Soft delete user (set deletedAt)
7. Revoke all refresh tokens
8. Return success message

**Acceptance Criteria:**
- Protected endpoint
- Permission check applied (users.delete)
- Tenant isolation enforced
- Soft delete implemented
- Prevent self-deletion
- All sessions invalidated

---

### Task 5.8: Implement Assign Roles Endpoint
**Description:** Assign or remove roles from user.

**Endpoint:** `POST /api/v1/users/:id/roles`

**Flow:**
1. Authenticate request (JWT guard)
2. Check permission (users.assign-roles)
3. Extract tenantId from token
4. Fetch user by ID and tenantId
5. Validate roles exist and belong to tenant
6. Prevent modifying Super Admin roles (unless requester is Super Admin)
7. Update user roles
8. Return updated user with roles

**Acceptance Criteria:**
- Protected endpoint
- Permission check applied (users.assign-roles)
- Tenant isolation enforced
- Role validation
- Super Admin role protection
- Returns updated roles

---

## 🏢 Phase 6: Tenants Module

### Task 6.1: Create Tenants Module Structure
**Description:** Set up the tenants management module.

**Commands to Run:**
```bash
nest g module modules/tenants
nest g controller modules/tenants
nest g service modules/tenants
```

**Acceptance Criteria:**
- Module structure created
- Module imported in app.module.ts

---

### Task 6.2: Create Tenant DTOs
**Description:** Create DTOs for tenant management.

**Files to Create:**
- `src/modules/tenants/dto/create-tenant.dto.ts`
- `src/modules/tenants/dto/update-tenant.dto.ts`
- `src/modules/tenants/dto/query-tenants.dto.ts`
- `src/modules/tenants/dto/tenant-response.dto.ts`

**Acceptance Criteria:**
- All DTOs have validation
- Swagger documentation added

---

### Task 6.3: Implement Tenant CRUD Endpoints
**Description:** Create endpoints for tenant management.

**Endpoints:**
- `GET /api/v1/tenants` - List tenants (Super Admin only)
- `GET /api/v1/tenants/:id` - Get tenant details
- `POST /api/v1/tenants` - Create tenant (Super Admin only)
- `PATCH /api/v1/tenants/:id` - Update tenant
- `DELETE /api/v1/tenants/:id` - Delete tenant (Super Admin only)

**Acceptance Criteria:**
- All endpoints protected
- Super Admin permission checks
- Business Admin can only view/update own tenant
- Proper tenant isolation
- Soft delete implemented

---

## 🔐 Phase 7: RBAC Module

### Task 7.1: Create RBAC Module Structure
**Description:** Set up the Role-Based Access Control module.

**Commands to Run:**
```bash
nest g module modules/rbac
nest g controller modules/rbac
nest g service modules/rbac
```

**Acceptance Criteria:**
- Module structure created
- Module imported in app.module.ts

---

### Task 7.2: Create RBAC DTOs
**Description:** Create DTOs for role and permission management.

**Files to Create:**
- `src/modules/rbac/dto/create-role.dto.ts`
- `src/modules/rbac/dto/update-role.dto.ts`
- `src/modules/rbac/dto/query-roles.dto.ts`
- `src/modules/rbac/dto/assign-permissions.dto.ts`
- `src/modules/rbac/dto/permission-response.dto.ts`

**Acceptance Criteria:**
- All DTOs have validation
- Swagger documentation added

---

### Task 7.3: Seed Default Permissions
**Description:** Create database seeder for default permissions.

**File to Create:**
- `src/database/seeds/permissions.seed.ts`

**Permissions to Seed:**
```typescript
// Users
users.create, users.read, users.update, users.delete, users.assign-roles

// Tenants
tenants.create, tenants.read, tenants.update, tenants.delete

// Roles
roles.create, roles.read, roles.update, roles.delete

// Permissions
permissions.read, permissions.assign

// Audit
audit.read
```

**Acceptance Criteria:**
- Seeder script created
- All permissions seeded
- Idempotent (can run multiple times)
- Command to run: `npm run seed:permissions`

---

### Task 7.4: Seed Default Roles
**Description:** Create database seeder for default roles with permissions.

**File to Create:**
- `src/database/seeds/roles.seed.ts`

**Roles to Seed:**
1. **Super Admin** (System-level, not tenant-scoped)
   - All permissions
   - Can manage all tenants
   - Can't be deleted or modified

2. **Business Admin** (Tenant-level)
   - All permissions except tenant management
   - Can manage own tenant
   - Can't be deleted (but can be modified)

3. **Staff** (Tenant-level)
   - Basic permissions (users.read, audit.read)
   - Can view users and audit logs
   - Can be fully customized per tenant

**Acceptance Criteria:**
- Seeder script created
- All default roles seeded
- Permissions assigned correctly
- Idempotent
- Command to run: `npm run seed:roles`

---

### Task 7.5: Implement Role Management Endpoints
**Description:** Create endpoints for role management.

**Endpoints:**
- `GET /api/v1/roles` - List roles
- `GET /api/v1/roles/:id` - Get role details
- `POST /api/v1/roles` - Create role
- `PATCH /api/v1/roles/:id` - Update role
- `DELETE /api/v1/roles/:id` - Delete role
- `POST /api/v1/roles/:id/permissions` - Assign permissions

**Acceptance Criteria:**
- All endpoints protected
- Permission checks applied
- Tenant isolation enforced
- System roles protected from modification
- Returns roles with permissions

---

### Task 7.6: Implement Permission Management Endpoints
**Description:** Create endpoints for permission management.

**Endpoints:**
- `GET /api/v1/permissions` - List all permissions
- `GET /api/v1/permissions/:id` - Get permission details

**Acceptance Criteria:**
- Protected endpoints
- Permission checks applied
- Returns categorized permissions

---

## 🔒 Phase 8: Security & Rate Limiting

### Task 8.1: Configure Helmet
**Description:** Add security headers using Helmet middleware.

**File to Update:**
- `src/main.ts`

**Configuration:**
```typescript
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
  },
}));
```

**Acceptance Criteria:**
- Helmet configured properly
- Security headers present in responses
- CSP policy not blocking legitimate requests

---

### Task 8.2: Configure CORS
**Description:** Configure Cross-Origin Resource Sharing.

**File to Update:**
- `src/main.ts`

**Configuration:**
```typescript
app.enableCors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3001',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Tenant-ID'],
});
```

**Acceptance Criteria:**
- CORS enabled for frontend URL
- Credentials allowed
- Proper methods and headers whitelisted

---

### Task 8.3: Configure Global Rate Limiting
**Description:** Implement rate limiting using @nestjs/throttler.

**File to Create:**
- `src/config/rate-limit.config.ts`

**File to Update:**
- `src/app.module.ts`

**Configuration:**
```typescript
ThrottlerModule.forRoot({
  ttl: 60, // 60 seconds
  limit: 100, // 100 requests per minute
}),
```

**Acceptance Criteria:**
- Global rate limiting applied
- Returns 429 Too Many Requests when exceeded
- TTL and limit configurable via env

---

### Task 8.4: Configure Endpoint-Specific Rate Limiting
**Description:** Apply stricter rate limits to auth endpoints.

**Files to Update:**
- `src/modules/auth/auth.controller.ts`

**Rate Limits:**
- Login: 5 requests per 15 minutes per IP
- Signup: 3 requests per 15 minutes per IP
- Forgot Password: 3 requests per hour per IP
- Refresh: 10 requests per minute per IP

**Implementation:**
```typescript
@Throttle(5, 60 * 15) // 5 requests per 15 minutes
@Post('login')
async login() { ... }
```

**Acceptance Criteria:**
- Auth endpoints have stricter limits
- Rate limits work per IP address
- Proper error messages returned

---

### Task 8.5: Implement Account Lockout
**Description:** Lock accounts after failed login attempts.

**Logic:**
- Lock account after 5 failed login attempts
- Lockout duration: 30 minutes
- Reset counter on successful login
- Notify user via email when locked

**Fields Used:**
- `failedLoginAttempts` - Counter
- `lockedUntil` - Timestamp for lock expiry

**Acceptance Criteria:**
- Account locked after 5 failures
- Lock expires after 30 minutes
- Counter resets on success
- Proper error message when locked
- Email notification sent

---

## 📚 Phase 9: API Documentation (Swagger)

### Task 9.1: Configure Swagger
**Description:** Set up Swagger/OpenAPI documentation.

**File to Update:**
- `src/main.ts`

**Configuration:**
```typescript
const config = new DocumentBuilder()
  .setTitle('Multi-Tenant SaaS API')
  .setDescription('API documentation for Multi-Tenant SaaS Boilerplate')
  .setVersion('1.0')
  .addTag('Authentication', 'Auth endpoints')
  .addTag('Users', 'User management')
  .addTag('Tenants', 'Tenant management')
  .addTag('Roles', 'Role management')
  .addTag('Permissions', 'Permission management')
  .addBearerAuth(
    {
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      name: 'JWT',
      description: 'Enter JWT token',
      in: 'header',
    },
    'JWT-auth',
  )
  .build();

const document = SwaggerModule.createDocument(app, config);
SwaggerModule.setup('api/docs', app, document);
```

**Acceptance Criteria:**
- Swagger available at /api/docs
- Bearer auth configured
- All tags defined
- Proper metadata set

---

### Task 9.2: Add Swagger Decorators to Auth Module
**Description:** Document all auth endpoints with Swagger.

**Decorators to Add:**
- `@ApiTags('Authentication')`
- `@ApiOperation({ summary: '...' })`
- `@ApiResponse({ status: 200, description: '...' })`
- `@ApiResponse({ status: 400, description: '...' })`
- `@ApiBearerAuth('JWT-auth')` for protected routes

**Acceptance Criteria:**
- All auth endpoints documented
- Request/response examples provided
- Error responses documented
- Try-it-out feature works

---

### Task 9.3: Add Swagger Decorators to Users Module
**Description:** Document all user management endpoints.

**Acceptance Criteria:**
- All user endpoints documented
- DTOs properly described
- Examples provided
- Permission requirements documented

---

### Task 9.4: Add Swagger Decorators to Tenants Module
**Description:** Document all tenant management endpoints.

**Acceptance Criteria:**
- All tenant endpoints documented
- Complete API documentation

---

### Task 9.5: Add Swagger Decorators to RBAC Module
**Description:** Document all role and permission endpoints.

**Acceptance Criteria:**
- All RBAC endpoints documented
- Complete API documentation

---

## 🧪 Phase 10: Testing

### Task 10.1: Set Up Testing Infrastructure
**Description:** Configure Jest for unit and e2e testing.

**Files to Create:**
- `src/test/jest.config.ts`
- `src/test/test.module.ts`
- `src/test/setup.ts`

**Configuration:**
- In-memory database for tests
- Mock services and repositories
- Test fixtures and factories

**Acceptance Criteria:**
- Jest configured properly
- Test database separate from development
- Tests can run in isolation

---

### Task 10.2: Write Unit Tests for Auth Service
**Description:** Test authentication business logic.

**File to Create:**
- `src/modules/auth/auth.service.spec.ts`

**Tests to Write:**
- Signup with valid data
- Signup with duplicate email
- Login with correct credentials
- Login with wrong password
- Login with unverified email
- Account lockout after failed attempts
- Email verification
- Password reset flow
- Token generation and validation

**Acceptance Criteria:**
- All test cases pass
- Code coverage > 80%
- Edge cases covered
- Mocks used properly

---

### Task 10.3: Write Unit Tests for Users Service
**Description:** Test user management business logic.

**File to Create:**
- `src/modules/users/users.service.spec.ts`

**Tests to Write:**
- Create user
- Update user
- Delete user
- List users with pagination
- Assign roles
- Tenant isolation

**Acceptance Criteria:**
- All test cases pass
- Code coverage > 80%
- Tenant isolation tested

---

### Task 10.4: Write E2E Tests for Auth Flow
**Description:** Test complete authentication flows.

**File to Create:**
- `test/auth.e2e-spec.ts`

**Tests to Write:**
- Complete signup → verify email → login flow
- Login → access protected route → logout
- Refresh token flow
- Forgot password → reset password flow
- Rate limiting enforcement

**Acceptance Criteria:**
- All E2E tests pass
- Real HTTP requests tested
- Database state verified
- Authentication flows work end-to-end

---

### Task 10.5: Write E2E Tests for User Management
**Description:** Test user CRUD operations.

**File to Create:**
- `test/users.e2e-spec.ts`

**Tests to Write:**
- List users with filters
- Create user
- Update user
- Delete user
- Assign roles
- Permission enforcement

**Acceptance Criteria:**
- All E2E tests pass
- Authorization tested
- Tenant isolation verified

---

## 🚀 Phase 11: Final Integration & Documentation

### Task 11.1: Create Database Seeder Script
**Description:** Create complete seeder for development data.

**File to Create:**
- `src/database/seeds/dev-data.seed.ts`

**Data to Seed:**
1. Default tenant (Demo Corp)
2. Super Admin user
3. Business Admin user for Demo Corp
4. Staff user for Demo Corp
5. All default roles with permissions

**Command:**
```bash
npm run seed:dev
```

**Acceptance Criteria:**
- Complete development data created
- Can run multiple times (idempotent)
- Credentials logged to console

---

### Task 11.2: Create Docker Compose File
**Description:** Set up Docker for PostgreSQL.

**File to Create:**
- `docker-compose.yml`

**Services:**
- PostgreSQL 15
- PgAdmin (optional)

**Acceptance Criteria:**
- Docker compose up works
- Services accessible
- Volumes for data persistence
- Environment variables from .env

---

### Task 11.3: Update README.md
**Description:** Write comprehensive project documentation.

**Sections to Include:**
1. Project Overview
2. Features List
3. Tech Stack
4. Prerequisites
5. Installation Steps
6. Environment Variables
7. Running the Application
8. API Documentation (link to Swagger)
9. Database Migrations
10. Seeding Data
11. Testing
12. Project Structure
13. Authentication Flow Diagram
14. Multi-Tenancy Explained
15. RBAC Explained
16. Contributing Guidelines
17. License

**Acceptance Criteria:**
- Comprehensive README
- Clear setup instructions
- Code examples provided
- Diagrams included

---

### Task 11.4: Create Postman Collection
**Description:** Export Swagger to Postman collection.

**File to Create:**
- `postman/SaaS-Boilerplate.postman_collection.json`
- `postman/SaaS-Boilerplate.postman_environment.json`

**Collections:**
1. Authentication (signup, login, logout, etc.)
2. Users Management
3. Tenants Management
4. Roles & Permissions

**Acceptance Criteria:**
- Complete API collection
- Environment variables configured
- Request examples included
- Pre-request scripts for auth

---

### Task 11.5: Final Testing & Validation
**Description:** Comprehensive testing of entire system.

**Checklist:**
- [ ] All unit tests passing
- [ ] All E2E tests passing
- [ ] Swagger documentation accessible
- [ ] All endpoints working via Postman
- [ ] Rate limiting working
- [ ] Account lockout working
- [ ] Email verification flow working
- [ ] Password reset flow working
- [ ] Multi-tenancy isolation working
- [ ] RBAC permissions working
- [ ] Refresh token rotation working
- [ ] Logout/logout-all working
- [ ] Audit logging working (if implemented)
- [ ] Error handling consistent
- [ ] Security headers present
- [ ] CORS configured correctly

**Acceptance Criteria:**
- All checklist items verified
- No critical bugs
- Performance acceptable
- Ready for deployment

---

## 📊 Summary

### Total Tasks: 84
### Estimated Time: 80-120 hours

### Phase Breakdown:
1. **Foundation & Setup** - 2 tasks (4 hours)
2. **Database Schema & Entities** - 6 tasks (12 hours)
3. **Common Infrastructure** - 8 tasks (16 hours)
4. **Authentication Module** - 14 tasks (24 hours)
5. **Users Module** - 8 tasks (12 hours)
6. **Tenants Module** - 3 tasks (4 hours)
7. **RBAC Module** - 6 tasks (10 hours)
8. **Security & Rate Limiting** - 5 tasks (8 hours)
9. **API Documentation (Swagger)** - 5 tasks (6 hours)
10. **Testing** - 5 tasks (12 hours)
11. **Final Integration & Documentation** - 5 tasks (8 hours)

---

## 🎯 Getting Started

1. Start with **Phase 1** (Foundation & Setup)
2. Follow the tasks sequentially within each phase
3. Test each task before moving to the next
4. Use NestJS CLI commands as specified
5. Commit code after completing each major task
6. Refer to Agent.md for architecture guidelines

---

## 📝 Notes

- Each task includes acceptance criteria for validation
- Follow DRY and KISS principles throughout
- Always use DTOs with validation
- Never expose sensitive data in responses
- Test tenant isolation thoroughly
- Document all endpoints with Swagger
- Write tests as you build features
- Keep security best practices in mind

---

## 🔗 References

- [Agent.md](./Agent.md) - Architecture and rules
- [NestJS Docs](https://docs.nestjs.com/)
- [TypeORM Docs](https://typeorm.io/)
- [Passport JWT](http://www.passportjs.org/packages/passport-jwt/)
- [Class Validator](https://github.com/typestack/class-validator)

---

**Good luck with the implementation! 🚀**
