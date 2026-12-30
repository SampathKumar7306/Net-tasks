import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * usernameValidator
 * Letters, numbers and underscores only; no spaces; must start with a letter.
 * Error key: invalidUsername
 */
export const usernameValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = control.value;

  // Empty values are handled by `required`.
  if (value === null || value === undefined || value === '') {
    return null;
  }

  if (typeof value !== 'string') {
    return { invalidUsername: true };
  }

  // Starts with an alphabetic character, the rest may be letters, digits or underscore.
  const isValid = /^[A-Za-z][A-Za-z0-9_]*$/.test(value);
  return isValid ? null : { invalidUsername: true };
};
