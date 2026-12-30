import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Accepts a GitHub repository URL such as https://github.com/user/repo or http://www.github.com/user/repo/ */
export const GITHUB_URL_PATTERN = /^https?:\/\/(www\.)?github\.com\/[A-Za-z0-9_.-]+\/?$/i;

/**
 * githubUrlValidator
 * Used on the optional "GitHub Repository URL" project control.
 * Empty values are valid; anything else must look like a GitHub repository URL.
 * Error key: invalidGithubUrl
 */
export const githubUrlValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const value = control.value;

  if (value === null || value === undefined || value === '') {
    return null;
  }

  if (typeof value !== 'string') {
    return { invalidGithubUrl: true };
  }

  return GITHUB_URL_PATTERN.test(value.trim()) ? null : { invalidGithubUrl: true };
};
