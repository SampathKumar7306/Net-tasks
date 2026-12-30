import { Directive, forwardRef } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, ValidationErrors, Validator } from '@angular/forms';
import { toIsoDate } from '../utils/date.utils';

/**
 * Template-driven validator that rejects appointment dates earlier than today.
 *
 * Usage: `<input type="date" name="appointmentDate" [(ngModel)]="..." appNoPastDate>`
 *
 * The validator is registered with NG_VALIDATORS so Angular merges its result
 * with the built-in `required` validation on the same control.
 */
@Directive({
  selector: '[appNoPastDate]',
  providers: [
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => NoPastDateDirective),
      multi: true,
    },
  ],
})
export class NoPastDateDirective implements Validator {
  validate(control: AbstractControl): ValidationErrors | null {
    const value = control.value as string | null;

    // Leave empty values to the `required` validator.
    if (!value) {
      return null;
    }

    const today = toIsoDate(new Date());

    // `<input type="date">` values are `YYYY-MM-DD`, so string comparison is chronological.
    return value < today ? { pastDate: true } : null;
  }
}
