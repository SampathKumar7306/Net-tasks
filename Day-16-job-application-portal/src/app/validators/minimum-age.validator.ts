import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * minimumAgeValidator(minAge)
 * Validator factory for a date-of-birth FormControl.
 * Rejects future dates and applicants younger than `minAge`.
 * Error key: minAge
 */
export function minimumAgeValidator(minAge: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    // Empty values are handled by `required`.
    if (value === null || value === undefined || value === '') {
      return null;
    }

    const dob = value instanceof Date ? new Date(value.getTime()) : new Date(value);

    // Invalid date (e.g. garbage string or NaN) -> fail gracefully.
    if (Number.isNaN(dob.getTime())) {
      return { minAge: true };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dob.setHours(0, 0, 0, 0);

    // Future date of birth is never allowed.
    if (dob.getTime() > today.getTime()) {
      return { minAge: true };
    }

    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    const dayDiff = today.getDate() - dob.getDate();

    // Birthday has not occurred yet this year.
    if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
      age--;
    }

    return age >= minAge ? null : { minAge: true };
  };
}
