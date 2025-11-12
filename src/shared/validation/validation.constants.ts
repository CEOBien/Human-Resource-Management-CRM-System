/**
 * Validation Constants
 * Shared validation rules, messages, and patterns
 * Used by both DTOs (class-validator) and Value Objects
 */

// Email validation
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const EMAIL_MAX_LENGTH = 255;

export const EMAIL_VALIDATION = {
  regex: EMAIL_REGEX,
  maxLength: EMAIL_MAX_LENGTH,
  messages: {
    required: 'Email không được để trống',
    invalid: 'Email không hợp lệ',
    tooLong: 'Email không được vượt quá 255 ký tự',
  },
};

// Password validation
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_REGEX_UPPERCASE = /[A-Z]/;
export const PASSWORD_REGEX_LOWERCASE = /[a-z]/;
export const PASSWORD_REGEX_NUMBER = /[0-9]/;
export const PASSWORD_REGEX_SPECIAL = /[!@#$%^&*(),.?":{}|<>]/; // Optional

export const PASSWORD_VALIDATION = {
  minLength: PASSWORD_MIN_LENGTH,
  regex: {
    uppercase: PASSWORD_REGEX_UPPERCASE,
    lowercase: PASSWORD_REGEX_LOWERCASE,
    number: PASSWORD_REGEX_NUMBER,
    special: PASSWORD_REGEX_SPECIAL,
  },
  messages: {
    required: 'Mật khẩu không được để trống',
    tooShort: `Mật khẩu phải có ít nhất ${PASSWORD_MIN_LENGTH} ký tự`,
    noUppercase: 'Mật khẩu phải có ít nhất một chữ cái viết hoa',
    noLowercase: 'Mật khẩu phải có ít nhất một chữ cái viết thường',
    noNumber: 'Mật khẩu phải có ít nhất một chữ số',
    noSpecial: 'Mật khẩu phải có ít nhất một ký tự đặc biệt', // Optional
  },
};

// Common validation
export const COMMON_VALIDATION = {
  messages: {
    required: 'Trường này không được để trống',
    invalidType: 'Kiểu dữ liệu không hợp lệ',
  },
};

