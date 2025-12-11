## 📋 Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [Core Principles](#core-principles)
3. [Project Structure](#project-structure)
4. [Must Follow](#must-follow)
5. [Architecture Flow](#architecture-flow)
6. [Tech Stack Reference](#tech-stack-reference)
---

## 🏗️ Architecture Overview

### System Type
**Multi-Tenant SaaS Backend Template** - A generic, reusable foundation for building management system SaaS applications (Gym Management, School Management, Hospital Management, etc.).

### Architecture Pattern
**Modular Monolith** with clear domain boundaries that allows future microservices extraction if scale demands it.

### Key Characteristics
- ✅ **Multi-tenant** with strict tenant isolation at database level
- ✅ **Role-Based Access Control (RBAC)** with granular permission system
- ✅ **Stateless authentication** using JWT tokens (access + refresh)
- ✅ **Event-driven architecture** for asynchronous operations
- ✅ **API-first** design with comprehensive Swagger documentation
- ✅ **Horizontal scalability** support out of the box
- ✅ **Database-agnostic** design (PostgreSQL recommended)
- ✅ **Audit trail** for all critical operations

---

## 🎯 Core Principles

- If you are starting to create a new feature, first create it's module using nest CLI commands:
  nest g module <feature name>
  nest g controller <feature name>
  nest g provider <feature name>
  nest g middleware <feature name>
  or starting to create any other (enum, guard, pipe, interceptor etc) file use CLI command to create it

- Must follow the Project Structure
- Keep the API Flow in the last of the file in consideration
- Keep "Don't Repeat Yourself" (DRY) principle in consideration
- Keep "Keep It Simple, Stupid" (KISS) principle in consideration
- Always use Data Transfer Objects (DTOs) combined with ValidationPipe and class-validator to strictly define and validate the properties of incoming requests.
- Configure your global ValidationPipe with whitelist: true to automatically strip extraneous properties from requests that do not match your DTO structure, adding a layer of security.
- Use Dependency Injection: Avoid manual instantiation (using new); instead, rely on the Injector to manage class instances and dependencies via the constructor, which facilitates easier testing and management.
- Standardize Error Handling: Throw built-in HTTP Exceptions (like NotFoundException) for logic errors and use Exception Filters to globally handle and format responses.
- Always check the incoming and returning type of a function.
  **AI Code Comment Rules** 
- Only add comments when absolutely necessary.
- Allowed
1. Explaining complex or non-obvious logic
2. Business rules or domain constraints
3. Edge cases, side effects etc
4. Security or performance reasoning
- Not Allowed
1. Comments that repeat names or types
2. Section headers like // Product, // Request, etc
3. Obvious explanations of simple code
4. Boilerplate descriptions of types, models, or fields
- Principle
1. Code should be self-explanatory.
2. Comment only where future developers would be confused without it.
---

## 📁 Project Structure

```
src/
├── common/                          # Shared utilities & infrastructure
│   ├── constants/                   # Application-wide constants
│   ├── decorators/                  # Custom decorators (@CurrentUser, @Permissions, etc.)
│   ├── dto/                         # Base DTOs (pagination, base-query)
│   ├── entities/                    # Base entities (BaseEntity, TenantScopedEntity)
│   ├── filters/                     # Exception filters
│   ├── guards/                      # Guards (JWT, Roles, Permissions, Tenant)
│   ├── interceptors/                # Interceptors (Logging, Transform, Timeout)
│   ├── middleware/                  # Middleware (Tenant context, Logger, Correlation ID)
│   ├── pipes/                       # Validation pipes
│   ├── interfaces/                  # Shared interfaces
│   └── utils/                       # Utility functions
│
├── config/                          # Configuration modules
│   ├── app.config.ts               # Application settings
│   ├── database.config.ts          # Database connection
│   ├── auth.config.ts              # JWT configuration
│   ├── queue.config.ts             # Queue configuration
│   ├── storage.config.ts           # File storage
│   └── email.config.ts             # Email providers
│
├── modules/                         # Feature modules
│   ├── auth/                        # Authentication & Authorization
│   ├── users/                       # User Management
│   ├── tenants/                     # Tenant/Business Management
│   ├── rbac/                        # Role-Based Access Control
│   ├── audit/                       # Audit Logging
│   ├── notifications/               # Email, SMS, Push notifications
│   ├── storage/                     # File Storage (Local, S3, Azure)
│   ├── webhooks/                    # Webhook System
│   └── health/                      # Health Checks
│
├── database/                        # Database related files
│   ├── migrations/                  # TypeORM migrations
│   ├── seeds/                       # Database seeders
│   ├── factories/                   # Test data factories
│   └── data-source.ts              # TypeORM DataSource config
│
├── jobs/                            # Background jobs
│   ├── processors/                  # Job processors (email, reports, cleanup)
│   └── jobs.module.ts
│
├── app.module.ts                    # Root application module
├── main.ts                          # Application entry point
└── app.service.ts                   # Root service

# Root Configuration Files
├── .env.example                     # Environment variables template
├── .env.development                 # Development environment
├── .env.production                  # Production environment
├── .gitignore
├── .eslintrc.js                     # ESLint configuration
├── .prettierrc                      # Prettier configuration
├── nest-cli.json                    # NestJS CLI config
├── package.json
├── tsconfig.json                    # TypeScript configuration
├── docker-compose.yml               # Docker services
├── Dockerfile                       # Production Docker image
├── README.md                        # Project documentation
└── Agent.md                         # This file
```

---

## 📜 Must Follow

### **Multi-Tenancy**
- Use shared database with `tenantId` column for tenant isolation; every tenant-scoped entity MUST include indexed `tenantId` i.e we are implementing a Row-Level Isolation.
- Extract `tenantId` from JWT token in middleware; NEVER trust it from request body/query params
- ALWAYS include `tenantId` in WHERE clause for tenant-scoped queries; use decorators to auto-inject tenant context

### **Authentication & Authorization**
- Use JWT with access tokens (15 min) and refresh tokens (7 days); store refresh tokens in database for revocation
- Implement three-tier roles (Super Admin, Business Admin, Staff) with permission-based authorization instead of hardcoded role checks
- Use permission decorators on routes; roles are bundles of permissions for flexible access control
- Must use the Sliding Session concept to make user experience much smoother!

### **Database Design**
- All entities MUST extend BaseEntity (id, timestamps, soft deletes) or TenantScopedEntity (adds tenantId, createdBy, updatedBy)
- NEVER use `synchronize: true` in production; ALWAYS use migrations for schema changes with reversible operations
- Use soft deletes by default; index all foreign keys and tenant_id; follow snake_case naming of tables

### **Module Design**
- Follow structure: dto/, entities/, *.controller.ts, *.service.ts, *.repository.ts (optional), *.module.ts, __tests__/
- Controller handles HTTP only; Service contains business logic and transactions; Repository encapsulates complex queries
- Every endpoint MUST have validated DTOs; NEVER expose internal entities; strip sensitive fields from responses

### **Security**
- EVERY DTO must have class-validator decorators; enable global validation pipe with whitelist and transform
- Hash passwords with bcrypt (10+ rounds); use Helmet for security headers; implement rate limiting (100/min global, 5/min auth)
- NEVER hardcode secrets; use environment variables; configure CORS properly; sanitize inputs to prevent XSS/SQL injection

### **API Design**
- Follow REST conventions with versioned URLs (/api/v1/...); use proper HTTP methods (GET, POST, PUT, PATCH, DELETE)
- Return consistent response format with success/error structure; include meta data (timestamp, requestId, pagination)
- Implement pagination (default: page 1, limit 10, max 100); support filtering, searching, and sorting via query params

### **Error Handling**
- Use structured error codes by category (Auth: 1xxx, Authz: 2xxx, Validation: 3xxx, Resource: 4xxx, System: 5xxx)
- Create custom exception classes extending NestJS exceptions; include context (entityId, tenantId, requestId)
- Implement global exception filter; log all errors with context; hide stack traces in production; return consistent format

---

## 🔄 Architecture Flow

### **Typical API Request Flow:**

```
┌──────────┐
│  CLIENT  │
└────┬─────┘
     │ 1. HTTP Request with JWT
     ↓
┌────────────────────────────────────────────────────┐
│              MIDDLEWARE LAYER                      │
│  - CORS Middleware                                 │
│  - Helmet (Security Headers)                       │
│  - Compression                                     │
│  - Correlation ID Middleware                       │
│  - Tenant Context Middleware (Extract tenantId)   │
│  - Logger Middleware                               │
└────┬───────────────────────────────────────────────┘
     │ 2. Request Context Ready
     ↓
┌────────────────────────────────────────────────────┐
│              GUARD LAYER                           │
│  - JWT Auth Guard (Validate token)                │
│  - Roles Guard (Check user role)                  │
│  - Permissions Guard (Check permissions)          │
│  - Tenant Guard (Verify tenant access)            │
└────┬───────────────────────────────────────────────┘
     │ 3. Authorized
     ↓
┌────────────────────────────────────────────────────┐
│              INTERCEPTOR LAYER (Before)            │
│  - Logging Interceptor (Log request)              │
│  - Timeout Interceptor (Set timeout)              │
└────┬───────────────────────────────────────────────┘
     │ 4. Pre-processing Complete
     ↓
┌────────────────────────────────────────────────────┐
│              PIPE LAYER                            │
│  - Validation Pipe (Validate DTO)                 │
│  - Transform Pipe (Transform data types)          │
└────┬───────────────────────────────────────────────┘
     │ 5. Data Validated
     ↓
┌────────────────────────────────────────────────────┐
│              CONTROLLER                            │
│  - Route handler method                           │
│  - Extract params, query, body                    │
│  - Call service method                            │
└────┬───────────────────────────────────────────────┘
     │ 6. Business Logic Request
     ↓
┌────────────────────────────────────────────────────┐
│              SERVICE LAYER                         │
│  - Business logic implementation                  │
│  - Transaction management                         │
│  - Call repository/external services              │
│  - Emit events                                    │
└────┬───────────────────────────────────────────────┘
     │ 7. Database Query
     ↓
┌────────────────────────────────────────────────────┐
│              REPOSITORY LAYER                      │
│  - Custom queries                                 │
│  - Query builders                                 │
│  - Database operations                            │
└────┬───────────────────────────────────────────────┘
     │ 8. Data Retrieved
     ↓
┌────────────────────────────────────────────────────┐
│              DATABASE (PostgreSQL)                 │
│  - Execute query                                  │
│  - Return results                                 │
└────┬───────────────────────────────────────────────┘
     │ 9. Results Return
     ↓
     [Back through Service → Controller]
     │
     ↓
┌────────────────────────────────────────────────────┐
│              INTERCEPTOR LAYER (After)             │
│  - Transform response format                      │
│  - Log response                                   │
└────┬───────────────────────────────────────────────┘
     │ 10. Response Ready
     ↓
┌────────────────────────────────────────────────────┐
│              EXCEPTION FILTER                      │
│  - Catch any errors                               │
│  - Format error response                          │
│  - Log errors                                     │
└────┬───────────────────────────────────────────────┘
     │ 11. HTTP Response
     ↓
┌──────────┐
│  CLIENT  │
└──────────┘
```

---

## 📚 Tech Stack Reference

### **Core Framework**
- **NestJS 10.x** - Progressive Node.js framework
- **TypeScript 5.x** - Type-safe JavaScript
- **Node.js 18+** - Runtime environment

### **Database**
- **PostgreSQL 15+** - Primary database (recommended)
- **TypeORM 0.3.x** - ORM for database operations
- **pg** - PostgreSQL driver

### **Authentication**
- **@nestjs/jwt** - JWT token generation
- **@nestjs/passport** - Authentication middleware
- **passport-jwt** - JWT strategy
- **bcrypt** - Password hashing

### **Validation**
- **class-validator** - DTO validation
- **class-transformer** - Type transformation

### **Background Jobs**
- **@nestjs/bull** - Queue management
- **bull** - Job queue

### **Logging**
- **nestjs-pino** - Structured logging
- **pino** - Fast JSON logger

### **API Documentation**
- **@nestjs/swagger** - OpenAPI/Swagger docs
- **swagger-ui-express** - Swagger UI

### **Security**
- **@nestjs/throttler** - Rate limiting
- **helmet** - Security headers
- **class-sanitizer** - Input sanitization
- **rate-limiter** - prevent DDoS

---

## 📖 Additional Resources

- **NestJS Documentation:** https://docs.nestjs.com/
- **TypeORM Documentation:** https://typeorm.io/
- **OWASP Security Guidelines:** https://owasp.org/
- **REST API Best Practices:** https://restfulapi.net/
- **Multi-Tenancy Patterns:** https://docs.microsoft.com/azure/architecture/patterns/
- **PostgreSQL Best Practices:** https://wiki.postgresql.org/wiki/Don%27t_Do_This