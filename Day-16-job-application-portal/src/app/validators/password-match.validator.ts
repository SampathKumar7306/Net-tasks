import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * passwordMatchValidator
 * FormGroup-level validator. Compares `password` and `confirmPassword` of the group.
 * Error key: passwordMismatch (set on the group itself).
 */
export const passwordMatchValidator: ValidatorFn = (
  group: AbstractControl,
): ValidationErrors | null => {
  const password = group.get('password')?.value;
  const confirmPassword = group.get('confirmPassword')?.value;

  // Do not flag a mismatch before the user has typed a confirmation.
  if (confirmPassword === null || confirmPassword === undefined || confirmPassword === '') {
    return null;
  }

  return password === confirmPassword ? null : { passwordMismatch: true };
};
