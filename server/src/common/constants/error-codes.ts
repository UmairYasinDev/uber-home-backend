/**
 * Application Error Codes
 * Categorized by domain:
 * 1xxx: Authentication (Auth)
 * 2xxx: Authorization (Authz)
 * 3xxx: Validation
 * 4xxx: Resource/Business Logic
 * 5xxx: System/Internal
 */
export const ErrorCodes = {
  // Authentication Errors
  AUTH_INVALID_CREDENTIALS: {
    code: 'INVALID_CREDENTIALS',
    message: 'Invalid credentials provided',
  },
  AUTH_ACCOUNT_LOCKED: {
    code: 'ACCOUNT_LOCKED',
    message: 'Account is locked due to too many failed attempts',
  },
  AUTH_EMAIL_NOT_VERIFIED: {
    code: 'EMAIL_NOT_VERIFIED',
    message: 'Email address is not verified',
  },
  AUTH_TOKEN_EXPIRED: {
    code: 'TOKEN_EXPIRED',
    message: 'Authentication token has expired',
  },
  AUTH_TOKEN_INVALID: {
    code: 'INVALID_TOKEN',
    message: 'Invalid authentication token',
  },
  AUTH_REFRESH_TOKEN_INVALID: {
    code: 'INVALID_REFRESH_TOKEN',
    message: 'Invalid or expired refresh token',
  },
  AUTH_USER_NOT_FOUND: {
    code: 'USER_NOT_FOUND',
    message: 'User account not found',
  },
  AUTH_USER_INACTIVE: {
    code: 'USER_INACTIVE',
    message: 'User account is inactive or suspended',
  },

  // Authorization Errors
  AUTHZ_FORBIDDEN: {
    code: 'ACCESS_DENIED',
    message: 'You do not have permission to perform this action',
  },
  AUTHZ_ROLE_REQUIRED: {
    code: 'ROLE_REQUIRED',
    message: 'Required role missing',
  },
  AUTHZ_PERMISSION_REQUIRED: {
    code: 'PERMISSION_REQUIRED',
    message: 'Required permission missing',
  },
  AUTHZ_TENANT_MISMATCH: {
    code: 'TENANT_MISMATCH',
    message: 'Resource does not belong to your tenant',
  },

  // Validation Errors
  VALIDATION_FAILED: {
    code: 'VALIDATION_FAILED',
    message: 'Input validation failed',
  },
  VALIDATION_INVALID_EMAIL: {
    code: 'INVALID_EMAIL',
    message: 'Invalid email format',
  },
  VALIDATION_WEAK_PASSWORD: {
    code: 'WEAK_PASSWORD',
    message: 'Password does not meet security requirements',
  },

  // Resource Errors
  RESOURCE_NOT_FOUND: {
    code: 'NOT_FOUND',
    message: 'Requested resource not found',
  },
  RESOURCE_ALREADY_EXISTS: {
    code: 'ALREADY_EXISTS',
    message: 'Resource already exists',
  },
  RESOURCE_CONFLICT: {
    code: 'CONFLICT',
    message: 'Resource conflict detected',
  },

  // System Errors
  SYSTEM_INTERNAL_ERROR: {
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Internal server error',
  },
  SYSTEM_DATABASE_ERROR: {
    code: 'DATABASE_ERROR',
    message: 'Database operation failed',
  },
  SYSTEM_TIMEOUT: {
    code: 'TIMEOUT',
    message: 'Operation timed out',
  },
};
