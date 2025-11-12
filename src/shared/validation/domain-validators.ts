/**
 * Domain Validation Helpers
 * Pure functions for domain layer validation (Value Objects)
 * These are framework-agnostic and can be used anywhere
 */

import { InvalidValueObjectException } from '../exceptions';
import {
  EMAIL_VALIDATION,
  PASSWORD_VALIDATION,
} from './validation.constants';

/**
 * Validate email format
 * Returns normalized email or throws exception
 */
export function validateEmail(email: string): string {
  if (!email || email.trim().length === 0) {
    throw new InvalidValueObjectException(EMAIL_VALIDATION.messages.required);
  }

  const trimmedEmail = email.trim().toLowerCase();

  if (!EMAIL_VALIDATION.regex.test(trimmedEmail)) {
    throw new InvalidValueObjectException(EMAIL_VALIDATION.messages.invalid);
  }

  if (trimmedEmail.length > EMAIL_VALIDATION.maxLength) {
    throw new InvalidValueObjectException(EMAIL_VALIDATION.messages.tooLong);
  }

  return trimmedEmail;
}

/**
 * Validate password strength
 * Returns void or throws exception
 */
export function validatePasswordStrength(plainPassword: string): void {
  if (!plainPassword || plainPassword.length < PASSWORD_VALIDATION.minLength) {
    throw new InvalidValueObjectException(
      PASSWORD_VALIDATION.messages.tooShort,
    );
  }

  if (!PASSWORD_VALIDATION.regex.uppercase.test(plainPassword)) {
    throw new InvalidValueObjectException(
      PASSWORD_VALIDATION.messages.noUppercase,
    );
  }

  if (!PASSWORD_VALIDATION.regex.lowercase.test(plainPassword)) {
    throw new InvalidValueObjectException(
      PASSWORD_VALIDATION.messages.noLowercase,
    );
  }

  if (!PASSWORD_VALIDATION.regex.number.test(plainPassword)) {
    throw new InvalidValueObjectException(
      PASSWORD_VALIDATION.messages.noNumber,
    );
  }
}

/**
 * Validate non-empty string
 */
export function validateNonEmpty(
  value: string,
  fieldName: string = 'Field',
): string {
  if (!value || value.trim().length === 0) {
    throw new InvalidValueObjectException(`${fieldName} cannot be empty`);
  }
  return value.trim();
}

