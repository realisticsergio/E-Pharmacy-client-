import type { RegisterOptions } from 'react-hook-form';

// Mirrors E-Pharmacy-server src/validators/userSchemas.js (Joi), so the API
// never rejects a form the client accepted.
const NAME_PATTERN = /^[\p{L}][\p{L}\s'.-]*$/u;
const PHONE_PATTERN = /^\+?\d{10,15}$/;
const PASSWORD_PATTERN = /^(?=.*\p{L})(?=.*\d).+$/u;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export interface LoginValues {
  email: string;
  password: string;
}

export interface RegisterValues extends LoginValues {
  name: string;
  phone: string;
}

const trimmed = (value: string) => value.trim();

export const nameRules: RegisterOptions<{ name: string }, 'name'> = {
  setValueAs: trimmed,
  required: 'Enter your name',
  minLength: { value: 2, message: 'Name must be at least 2 characters' },
  maxLength: { value: 50, message: 'Name must be at most 50 characters' },
  pattern: {
    value: NAME_PATTERN,
    message: 'Use letters, spaces, apostrophes, dots and hyphens only',
  },
};

export const emailRules: RegisterOptions<{ email: string }, 'email'> = {
  setValueAs: (value: string) => value.trim().toLowerCase(),
  required: 'Enter your email',
  maxLength: { value: 254, message: 'Email is too long' },
  pattern: { value: EMAIL_PATTERN, message: 'Enter a valid email address' },
};

export const phoneRules: RegisterOptions<{ phone: string }, 'phone'> = {
  setValueAs: trimmed,
  required: 'Enter your phone number',
  pattern: {
    value: PHONE_PATTERN,
    message: 'Use 10-15 digits, optionally starting with +',
  },
};

export const newPasswordRules: RegisterOptions<RegisterValues, 'password'> = {
  required: 'Enter a password',
  minLength: { value: 8, message: 'Password must be at least 8 characters' },
  maxLength: { value: 64, message: 'Password must be at most 64 characters' },
  pattern: {
    value: PASSWORD_PATTERN,
    message: 'Password needs at least one letter and one digit',
  },
};

export const loginPasswordRules: RegisterOptions<LoginValues, 'password'> = {
  required: 'Enter your password',
};
