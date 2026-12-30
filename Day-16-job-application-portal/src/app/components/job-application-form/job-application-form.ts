import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  Application,
  ApplicationPayload,
  EXPERIENCE_TYPES,
  ExperienceType,
  GENDERS,
  JOB_ROLES,
  NOTICE_PERIODS,
  PROFICIENCY_LEVELS,
  QUALIFICATIONS,
} from '../../models/application.model';
import { ApplicationService } from '../../services/application.service';
import {
  duplicateSkillsValidator,
  emailDomainValidator,
  findDuplicateSkillIndices,
  githubUrlValidator,
  minimumAgeValidator,
  nameValidator,
  passwordMatchValidator,
  passwordStrengthValidator,
  usernameValidator,
} from '../../validators';

/** Allowed email domains used by the parameterised emailDomainValidator. */
export const ALLOWED_EMAIL_DOMAINS = ['gmail.com', 'outlook.com', 'yahoo.com'];

/** Live password requirement checklist (keys match passwordStrengthValidator errors). */
interface PasswordRule {
  key: 'minLength' | 'uppercase' | 'lowercase' | 'number' | 'special' | 'noWhitespace';
  label: string;
  message: string;
}

@Component({
  selector: 'app-job-application-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './job-application-form.html',
})
export class JobApplicationForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly applicationService = inject(ApplicationService);
  private readonly destroyRef = inject(DestroyRef);

  // ---------- Template option lists / constants ----------
  readonly allowedDomains = ALLOWED_EMAIL_DOMAINS;
  readonly genders = GENDERS;
  readonly qualifications = QUALIFICATIONS;
  readonly jobRoles = JOB_ROLES;
  readonly experienceTypes = EXPERIENCE_TYPES;
  readonly proficiencyLevels = PROFICIENCY_LEVELS;
  readonly noticePeriods = NOTICE_PERIODS;
  readonly currentYear = new Date().getFullYear();
  readonly maxSkills = 10;
  /** Local today's date (yyyy-mm-dd) used as the max attribute on the date-of-birth input. */
  readonly todayIso = (() => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
  })();

  readonly passwordRules: PasswordRule[] = [
    { key: 'minLength', label: 'At least 6 characters', message: 'Password must be at least 6 characters long.' },
    { key: 'uppercase', label: 'At least one uppercase letter', message: 'Password must contain at least one uppercase letter.' },
    { key: 'lowercase', label: 'At least one lowercase letter', message: 'Password must contain at least one lowercase letter.' },
    { key: 'number', label: 'At least one number', message: 'Password must contain at least one number.' },
    { key: 'special', label: 'At least one special character', message: 'Password must contain at least one special character.' },
    { key: 'noWhitespace', label: 'No whitespace', message: 'Password must not contain any whitespace.' },
  ];

  // ---------- The reactive form ----------
  applicationForm!: FormGroup;

  // ---------- UI state ----------
  submitted = false;
  successMessage = '';
  errorSummary = '';
  demoMessage = '';
  lastSubmitted: Application | null = null;
  showRawValue = false;
  rawValueJson = '';

  /** Indexes of skill rows whose names are duplicated (kept in sync via updateDuplicateSkills). */
  duplicateSkillIndices: number[] = [];

  ngOnInit(): void {
    this.buildForm();

    // ---------------------------------------------------------------------
    // Conditional validation (Task 5)
    // valueChanges + setValidators() + clearValidators() + updateValueAndValidity()
    // ---------------------------------------------------------------------
    this.professionalInformation
      .get('experienceType')!
      .valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((experienceType: ExperienceType | '') => {
        this.applyExperienceValidators(experienceType);
      });

    // Apply the correct validators for the initial value (empty => Fresher-like state).
    this.applyExperienceValidators(this.professionalInformation.get('experienceType')!.value as ExperienceType | '');

    // ---------------------------------------------------------------------
    // Duplicate skill names (Task 4)
    // A FormArray-level validator is NOT re-run automatically when a child value changes,
    // so we listen to skills.valueChanges and call skills.updateValueAndValidity(), which
    // runs duplicateSkillsValidator and bubbles the new validity up to the root form.
    // ---------------------------------------------------------------------
    this.skills.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.updateDuplicateSkills();
    });

    // Refresh the "Show Raw Value" preview while it is visible.
    this.applicationForm.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      if (this.showRawValue) {
        this.refreshRawValue();
      }
    });
  }

  // =====================================================================
  // Form creation
  // =====================================================================
  private buildForm(): void {
    this.applicationForm = this.fb.group({
      personalInformation: this.fb.group({
        fullName: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(60), nameValidator]],
        email: [
          '',
          [Validators.required, Validators.email, emailDomainValidator(ALLOWED_EMAIL_DOMAINS)],
        ],
        phoneNumber: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
        dateOfBirth: ['', [Validators.required, minimumAgeValidator(18)]],
        gender: ['', [Validators.required]],
        address: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(200)]],
        city: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
        pinCode: ['', [Validators.required, Validators.pattern(/^[0-9]{6}$/)]],
      }),
      educationalInformation: this.fb.group({
        qualification: ['', [Validators.required]],
        specialization: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
        collegeName: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(120)]],
        // Graduation year cannot be a future year: Validators.max(currentYear).
        graduationYear: [null, [Validators.required, Validators.min(1980), Validators.max(this.currentYear), Validators.pattern(/^\d{4}$/)]],
        percentage: [null, [Validators.required, Validators.min(0), Validators.max(100)]],
      }),
      professionalInformation: this.fb.group({
        jobRole: ['', [Validators.required]],
        experienceType: ['', [Validators.required]],
        // The three conditional controls start without validators (Fresher state).
        yearsOfExperience: [null],
        previousCompany: [''],
        expectedSalary: [null, [Validators.required, Validators.min(15000)]],
        preferredLocation: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
        noticePeriod: [''],
      }),
      accountInformation: this.fb.group(
        {
          username: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(20), usernameValidator]],
          password: ['', [Validators.required, passwordStrengthValidator]],
          confirmPassword: ['', [Validators.required]],
          terms: [false, [Validators.requiredTrue]],
        },
        { validators: [passwordMatchValidator] }, // cross-field (FormGroup-level) validator
      ),
      skills: this.fb.array([this.createSkillGroup()], { validators: [duplicateSkillsValidator] }),
      projects: this.fb.array([]),
    });
  }

  private createSkillGroup(): FormGroup {
    return this.fb.group({
      skillName: ['', [Validators.required, Validators.maxLength(40)]],
      proficiency: ['', [Validators.required]],
    });
  }

  private createProjectGroup(): FormGroup {
    return this.fb.group({
      projectTitle: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      technologiesUsed: ['', [Validators.required, Validators.maxLength(150)]],
      projectDescription: ['', [Validators.required, Validators.minLength(20), Validators.maxLength(1000)]],
      githubUrl: ['', [githubUrlValidator]],
    });
  }

  // =====================================================================
  // Typed accessors used by the template and by the methods below
  // =====================================================================
  get personalInformation(): FormGroup {
    return this.applicationForm.get('personalInformation') as FormGroup;
  }

  get educationalInformation(): FormGroup {
    return this.applicationForm.get('educationalInformation') as FormGroup;
  }

  get professionalInformation(): FormGroup {
    return this.applicationForm.get('professionalInformation') as FormGroup;
  }

  get accountInformation(): FormGroup {
    return this.applicationForm.get('accountInformation') as FormGroup;
  }

  get skills(): FormArray {
    return this.applicationForm.get('skills') as FormArray;
  }

  get projects(): FormArray {
    return this.applicationForm.get('projects') as FormArray;
  }

  /** True when Experience Type is "Experienced" (controls the conditional fields in the template). */
  get isExperienced(): boolean {
    return this.professionalInformation.get('experienceType')?.value === 'Experienced';
  }

  /** Template helpers for the FormArray rows. */
  skillGroup(index: number): FormGroup {
    return this.skills.at(index) as FormGroup;
  }

  projectGroup(index: number): FormGroup {
    return this.projects.at(index) as FormGroup;
  }

  // =====================================================================
  // Validation display helpers
  // =====================================================================

  /** Control for a dot-separated path such as 'personalInformation.fullName' or 'skills.0.skillName'. */
  private controlAt(path: string): AbstractControl | null {
    return this.applicationForm.get(path);
  }

  /** True when the control is invalid AND the user has touched or changed it. */
  showError(path: string): boolean {
    const control = this.controlAt(path);
    return !!control && control.invalid && (control.touched || control.dirty);
  }

  /** True when the control is valid AND touched/dirty (used for Bootstrap is-valid). */
  isFieldValid(path: string): boolean {
    const control = this.controlAt(path);
    return !!control && control.valid && (control.touched || control.dirty);
  }

  /** Password mismatch is shown only once Confirm Password has been touched or changed. */
  showPasswordMismatch(): boolean {
    if (!this.accountInformation.hasError('passwordMismatch')) {
      return false;
    }
    const confirm = this.accountInformation.get('confirmPassword');
    return !!confirm && (confirm.touched || confirm.dirty);
  }

  isDuplicateSkill(index: number): boolean {
    return this.duplicateSkillIndices.includes(index);
  }

  /** Live checklist: rule is satisfied only when the password is non-empty and has no such error. */
  passwordRuleOk(key: PasswordRule['key']): boolean {
    const password = this.accountInformation.get('password');
    return !!password && !!password.value && !password.hasError(key);
  }

  /** Individual password rule error is displayed when the password is invalid and touched/dirty. */
  showPasswordError(key: PasswordRule['key']): boolean {
    return this.showError('accountInformation.password') && this.accountInformation.get('password')!.hasError(key);
  }

  // =====================================================================
  // Conditional validation based on Experience Type
  // =====================================================================

  /**
   * Applies / removes validators for the experience-dependent fields.
   *
   * - Experienced: setValidators() adds required/min validators to Years of Experience,
   *   Previous Company and Notice Period; updateValueAndValidity() recalculates validity.
   * - Fresher (or empty): clearValidators() removes them and updateValueAndValidity()
   *   makes the controls valid again; their hidden values are reset.
   */
  private applyExperienceValidators(experienceType: ExperienceType | ''): void {
    const professional = this.professionalInformation;
    const years = professional.get('yearsOfExperience')!;
    const previousCompany = professional.get('previousCompany')!;
    const noticePeriod = professional.get('noticePeriod')!;

    if (experienceType === 'Experienced') {
      // setValidators(): these fields become mandatory only for experienced candidates.
      years.setValidators([
        Validators.required,
        Validators.min(1), // must be greater than zero
        Validators.max(50),
        Validators.pattern(/^[0-9]+(\.[0-9])?$/),
      ]);
      previousCompany.setValidators([
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(100),
      ]);
      noticePeriod.setValidators([Validators.required]);
    } else {
      // clearValidators(): hidden fields must not block submission for Freshers.
      years.clearValidators();
      previousCompany.clearValidators();
      noticePeriod.clearValidators();

      // Keep hidden values clean so stale data is never submitted.
      if (years.value !== null) years.reset(null, { emitEvent: false });
      if (previousCompany.value) previousCompany.reset('', { emitEvent: false });
      if (noticePeriod.value) noticePeriod.reset('', { emitEvent: false });
    }

    // updateValueAndValidity(): recalculate validation status after changing validators.
    years.updateValueAndValidity({ emitEvent: false });
    previousCompany.updateValueAndValidity({ emitEvent: false });
    noticePeriod.updateValueAndValidity({ emitEvent: false });
  }

  // =====================================================================
  // Duplicate skill names
  // =====================================================================

  /**
   * Re-runs the FormArray-level duplicateSkillsValidator and remembers which rows are duplicates.
   * Called from the skills.valueChanges subscription and after every add/remove.
   */
  updateDuplicateSkills(): void {
    this.skills.updateValueAndValidity({ emitEvent: false });
    this.duplicateSkillIndices = findDuplicateSkillIndices(this.skills);
  }

  // =====================================================================
  // Skills FormArray: push() / removeAt()
  // =====================================================================

  canAddSkill(): boolean {
    return this.skills.length < this.maxSkills;
  }

  get skillsLimitReached(): boolean {
    return this.skills.length >= this.maxSkills;
  }

  /** Adds a new skill FormGroup (max 10). Uses FormArray.push(). */
  addSkill(): void {
    if (this.skillsLimitReached) {
      return;
    }
    this.skills.push(this.createSkillGroup());
    this.updateDuplicateSkills();
  }

  /** Removes a skill row with FormArray.removeAt(). At least one row is always kept. */
  removeSkill(index: number): void {
    if (this.skills.length <= 1) {
      return;
    }
    this.skills.removeAt(index);
    this.updateDuplicateSkills();
  }

  // =====================================================================
  // Projects FormArray: push() / removeAt()
  // =====================================================================

  /** Adds a new project FormGroup. Uses FormArray.push(). */
  addProject(): void {
    this.projects.push(this.createProjectGroup());
  }

  /** Removes a project row with FormArray.removeAt(). */
  removeProject(index: number): void {
    if (index < 0 || index >= this.projects.length) {
      return;
    }
    this.projects.removeAt(index);
  }

  // =====================================================================
  // Task 6 - Form methods demo
  // =====================================================================

  /**
   * setValue(): populates the COMPLETE form, including both FormArrays.
   * The arrays are rebuilt to the sample size first so that the value object
   * matches every control of the form exactly (setValue is strict about structure).
   */
  fillSampleApplication(): void {
    this.successMessage = '';
    this.errorSummary = '';
    this.submitted = false;

    // Rebuild the arrays so the number of rows matches the sample data.
    this.skills.clear();
    [1, 2].forEach(() => this.skills.push(this.createSkillGroup()));
    this.projects.clear();
    this.projects.push(this.createProjectGroup());

    this.applicationForm.setValue({
      personalInformation: {
        fullName: 'Ravi Kumar',
        email: 'ravi.kumar@gmail.com',
        phoneNumber: '9876543210',
        dateOfBirth: '1998-05-15',
        gender: 'Male',
        address: 'Flat 402, Lake View Residency, Indiranagar',
        city: 'Bengaluru',
        pinCode: '560038',
      },
      educationalInformation: {
        qualification: 'B.Tech',
        specialization: 'Computer Science and Engineering',
        collegeName: 'Visvesvaraya Technological University',
        graduationYear: 2020,
        percentage: 82.5,
      },
      professionalInformation: {
        jobRole: 'Full Stack Developer',
        experienceType: 'Experienced',
        yearsOfExperience: 4,
        previousCompany: 'Infosys Limited',
        expectedSalary: 950000,
        preferredLocation: 'Bengaluru',
        noticePeriod: '30 Days',
      },
      accountInformation: {
        username: 'ravi_kumar01',
        password: 'Job@123', // sample credential - never stored by the service
        confirmPassword: 'Job@123',
        terms: true,
      },
      skills: [
        { skillName: 'Angular', proficiency: 'Advanced' },
        { skillName: 'TypeScript', proficiency: 'Intermediate' },
      ],
      projects: [
        {
          projectTitle: 'Job Application Portal',
          technologiesUsed: 'Angular, Reactive Forms, Bootstrap',
          projectDescription:
            'A responsive portal that validates and stores job applications entirely in the browser.',
          githubUrl: 'https://github.com/ravikumar/job-portal',
        },
      ],
    });

    this.updateDuplicateSkills();
    this.refreshRawValue();
    this.demoMessage =
      'setValue() loaded the complete sample application (Experienced, 2 skills, 1 project). Sample password: Job@123';
  }

  /**
   * patchValue(): updates only the selected personal information fields.
   * Every other control in the form (including other personal fields) stays untouched.
   */
  patchPersonalInfo(): void {
    this.personalInformation.patchValue({
      address: '12 MG Road, Ashok Nagar',
      city: 'Chennai',
      pinCode: '600083',
    });
    this.demoMessage =
      'patchValue() updated only address, city and PIN code in personalInformation — all other fields were left untouched.';
  }

  /** reset(): clears the form back to its default state (Fresher, 1 empty skill, no projects). */
  resetApplicationForm(): void {
    this.successMessage = '';
    this.errorSummary = '';
    this.submitted = false;
    this.performReset();
    this.demoMessage = 'reset() cleared every field and restored the default state (Fresher, 1 empty skill, no projects).';
  }

  /**
   * Shared reset logic. Also used after a successful submission so the form is ready
   * for the next application while the success alert stays visible.
   */
  private performReset(): void {
    // reset() with explicit default values for every group.
    this.applicationForm.reset({
      personalInformation: {
        fullName: '',
        email: '',
        phoneNumber: '',
        dateOfBirth: '',
        gender: '',
        address: '',
        city: '',
        pinCode: '',
      },
      educationalInformation: {
        qualification: '',
        specialization: '',
        collegeName: '',
        graduationYear: null,
        percentage: null,
      },
      professionalInformation: {
        jobRole: '',
        experienceType: '',
        yearsOfExperience: null,
        previousCompany: '',
        expectedSalary: null,
        preferredLocation: '',
        noticePeriod: '',
      },
      accountInformation: {
        username: '',
        password: '',
        confirmPassword: '',
        terms: false,
      },
    });

    // reset() keeps the existing FormArray length, so rebuild defaults explicitly.
    this.skills.clear();
    this.skills.push(this.createSkillGroup());
    this.projects.clear();

    // Make sure the conditional validators match the reset (empty) experience type.
    this.applyExperienceValidators('');
    this.updateDuplicateSkills();
    this.refreshRawValue();
  }

  /** getRawValue(): returns all values including any disabled controls, shown as JSON. */
  toggleRawValue(): void {
    this.showRawValue = !this.showRawValue;
    if (this.showRawValue) {
      this.refreshRawValue();
      console.log('getRawValue():', this.applicationForm.getRawValue());
      this.demoMessage = 'getRawValue() output is shown below (it also includes disabled controls, unlike value).';
    }
  }

  private refreshRawValue(): void {
    this.rawValueJson = JSON.stringify(this.applicationForm.getRawValue(), null, 2);
  }

  /** markAllAsTouched() demo: reveals every validation error at once. */
  markAllAsTouchedDemo(): void {
    this.applicationForm.markAllAsTouched();
    if (this.applicationForm.invalid) {
      this.errorSummary =
        'markAllAsTouched() was called — every field is now touched and all validation errors are visible. Fix them to enable Submit.';
    } else {
      this.errorSummary = '';
      this.demoMessage = 'markAllAsTouched() was called, but the form is valid so there are no errors to show.';
    }
  }

  dismissSuccess(): void {
    this.successMessage = '';
  }

  dismissDemoMessage(): void {
    this.demoMessage = '';
  }

  // =====================================================================
  // Submit
  // =====================================================================
  onSubmit(): void {
    this.submitted = true;
    this.successMessage = '';
    this.errorSummary = '';

    // Make sure duplicate skills are evaluated on the latest values.
    this.updateDuplicateSkills();

    if (this.applicationForm.invalid) {
      // markAllAsTouched(): show every validation error under the invalid fields.
      this.applicationForm.markAllAsTouched();
      this.errorSummary = 'Your application was not submitted. Please fix the highlighted errors and try again.';
      this.scrollToTop();
      return;
    }

    // getRawValue() includes every control; the service strips password / confirmPassword.
    const stored = this.applicationService.addApplication(
      this.applicationForm.getRawValue() as ApplicationPayload,
    );
    this.lastSubmitted = stored;
    this.submitted = false;
    this.successMessage = `Application #${stored.id} submitted successfully for ${stored.personalInformation.fullName} (${stored.professionalInformation.jobRole}). Passwords were removed before storing.`;

    // Reset the form for the next application; the success alert stays visible at the top.
    this.performReset();
    this.demoMessage = '';
    this.scrollToTop();
  }

  /** Brings the alerts at the top of the page into view after submitting. */
  private scrollToTop(): void {
    setTimeout(() => {
      const top = globalThis.document?.getElementById('apply-top');
      top?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 0);
  }
}
