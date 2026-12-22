import type { RegisterOptions } from 'react-hook-form';

import type { PaymentMethod } from './types';

// Mirrors checkoutSchema in E-Pharmacy-server src/validators/cartSchemas.js;
// name, email and phone share the rules in auth-validation.ts.
export const addressRules: RegisterOptions<{ address: string }, 'address'> = {
  setValueAs: (value: string) => value.trim(),
  required: 'Enter your delivery address',
  minLength: { value: 5, message: 'Address must be at least 5 characters' },
  maxLength: { value: 200, message: 'Address must be at most 200 characters' },
};

export const PAYMENT_OPTIONS: { value: PaymentMethod; label: string }[] = [
  { value: 'Cash On Delivery', label: 'Cash On Delivery' },
  { value: 'Bank', label: 'Bank' },
];
