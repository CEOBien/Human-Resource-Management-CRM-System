/**
 * Authentication Constants
 * Centralized constants for authentication domain
 */

// Token expiration (in seconds)
export const TOKEN_EXPIRATION = {
  DEFAULT: 24 * 60 * 60, // 1 day
  REMEMBER_ME: 7 * 24 * 60 * 60, // 7 days
} as const;

// Error messages
export const AUTH_ERROR_MESSAGES = {
  INVALID_CREDENTIALS: 'Invalid email or password',
  USER_NOT_ACTIVE: 'User account is not active',
  USER_NOT_FOUND: 'User not found',
} as const;

