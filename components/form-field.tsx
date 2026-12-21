import type { InputHTMLAttributes } from 'react';
import type { FieldError, UseFormRegisterReturn } from 'react-hook-form';

type FormFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'name'> & {
  registration: UseFormRegisterReturn;
  error?: FieldError;
};

/** Text input wired to react-hook-form with an inline validation message. */
export function FormField({
  registration,
  error,
  id,
  ...props
}: FormFieldProps) {
  const inputId = id ?? `field-${registration.name}`;
  const errorId = `${inputId}-error`;

  return (
    <div className={`form-field${error ? ' form-field--invalid' : ''}`}>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...props}
        {...registration}
      />
      {error?.message ? (
        <span className="form-field__error" id={errorId} role="alert">
          {error.message}
        </span>
      ) : null}
    </div>
  );
}
