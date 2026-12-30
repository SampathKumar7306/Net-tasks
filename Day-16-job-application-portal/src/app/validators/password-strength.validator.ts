import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Error shape returned by passwordStrengthValidator. */
export interface PasswordStrengthErrors {
  minLength?: boolean;
  uppercase?: boolean;
  lowercase?: boolean;
  number?: boolean;
  special?: boolean;
  noWhitespace?: boolean;
}

/**
 * passwordStrengthValidator
 * Returns an object with one key per failed rule so the template can show
 * an individual message for every missing requirement.
 */
export const passwordStrengthValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const value = control.value;

  // Empty values are handled by `required`.
  if (value === null || value === undefined || value === '') {
    return null;
  }

  if (typeof value !== 'string') {
    return {
      minLength: true,
      uppercase: true,
      lowercase: true,
      number: true,
      special: true,
    } satisfies PasswordStrengthErrors;
  }

  const errors: PasswordStrengthErrors = {};

  if (value.length < 6) {
    errors.minLength = true;
  }
  if (!/[A-Z]/.test(value)) {
    errors.uppercase = true;
  }
  if (!/[a-z]/.test(value)) {
    errors.lowercase = true;
  }
  if (!/[0-9]/.test(value)) {
    errors.number = true;
  }
  if (!/[^A-Za-z0-9\s]/.test(value)) {
    errors.special = true;
  }
  if (/\s/.test(value)) {
    errors.noWhitespace = true;
  }

  return Object.keys(errors).length > 0 ? errors : null;
};
