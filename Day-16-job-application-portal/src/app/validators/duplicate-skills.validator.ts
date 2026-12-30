import { AbstractControl, FormArray, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Returns the indexes (0-based) of skill rows whose names are duplicated.
 * Comparison is case-insensitive and ignores surrounding whitespace.
 * Empty names are ignored (they are already invalid because of `required`).
 */
export function findDuplicateSkillIndices(skills: AbstractControl | null | undefined): number[] {
  if (!skills) {
    return [];
  }

  const seen = new Map<string, number>();
  const duplicates = new Set<number>();

  if (!(skills instanceof FormArray)) {
    return [];
  }

  skills.controls.forEach((control, index) => {
    const rawName = control.get('skillName')?.value;
    const name = typeof rawName === 'string' ? rawName.trim().toLowerCase() : '';

    if (!name) {
      return;
    }

    if (seen.has(name)) {
      duplicates.add(seen.get(name)!);
      duplicates.add(index);
    } else {
      seen.set(name, index);
    }
  });

  return Array.from(duplicates).sort((a, b) => a - b);
}

/**
 * Array-level validator for the `skills` FormArray.
 * Sets `{ duplicateSkill: true }` on the array when any two non-empty skill names match.
 *
 * NOTE: Angular does not automatically re-run an array-level validator when a child
 * control changes, so the form component subscribes to `skills.valueChanges` and calls
 * `skills.updateValueAndValidity({ emitEvent: false })`, which invokes this validator.
 */
export const duplicateSkillsValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const duplicates = findDuplicateSkillIndices(control);
  return duplicates.length > 0 ? { duplicateSkill: true } : null;
};
