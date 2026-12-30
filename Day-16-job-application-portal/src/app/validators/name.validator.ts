import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * nameValidator
 * Allows only alphabetic characters and spaces. Numbers / special characters are rejected
 * and a name made up only of spaces is rejected as well.
 * Error key: invalidName
 */
export const nameValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = control.value;

  // Let `required` handle empty values.
  if (value === null || value === undefined || value === '') {
    return null;
  }

  if (typeof value !== 'string') {
    return { invalidName: true };
  }

  // At least one letter is required and only letters + spaces are allowed.
  const isValid = /^[A-Za-z ]+$/.test(value) && /[A-Za-z]/.test(value);
  return isValid ? null : { invalidName: true };
};
