import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * emailDomainValidator(allowedDomains)
 * Parameterised validator factory. Checks that the email's domain is part of the allowed list.
 * Error key: invalidDomain
 */
export function emailDomainValidator(allowedDomains: string[]): ValidatorFn {
  const normalised = allowedDomains.map((domain) => domain.trim().toLowerCase());

  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    // Empty values are handled by `required`; malformed emails by Validators.email.
    if (value === null || value === undefined || value === '') {
      return null;
    }

    if (typeof value !== 'string' || !value.includes('@')) {
      return { invalidDomain: true };
    }

    const domain = value.slice(value.lastIndexOf('@') + 1).trim().toLowerCase();
    const hasLocalPart = value.slice(0, value.lastIndexOf('@')).trim().length > 0;
    const isAllowed = hasLocalPart && normalised.includes(domain);

    return isAllowed ? null : { invalidDomain: true };
  };
}
