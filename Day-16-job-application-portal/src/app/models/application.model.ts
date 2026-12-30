/**
 * Strongly typed models for the Online Job Application Portal.
 * The account section that is stored NEVER contains password / confirmPassword.
 */

export type Gender = 'Male' | 'Female' | 'Other';

export type Qualification = 'B.Tech' | 'B.E' | 'B.Sc' | 'BCA' | 'MCA' | 'M.Tech' | 'MBA';

export type JobRole =
  | 'Frontend Developer'
  | 'Backend Developer'
  | 'Full Stack Developer'
  | 'Software Tester'
  | 'Data Analyst'
  | 'UI/UX Designer';

export type ExperienceType = 'Fresher' | 'Experienced';

export type ProficiencyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export const GENDERS: Gender[] = ['Male', 'Female', 'Other'];

export const QUALIFICATIONS: Qualification[] = ['B.Tech', 'B.E', 'B.Sc', 'BCA', 'MCA', 'M.Tech', 'MBA'];

export const JOB_ROLES: JobRole[] = [
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Software Tester',
  'Data Analyst',
  'UI/UX Designer',
];

export const EXPERIENCE_TYPES: ExperienceType[] = ['Fresher', 'Experienced'];

export const PROFICIENCY_LEVELS: ProficiencyLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export const NOTICE_PERIODS = ['Immediate', '15 Days', '30 Days', '60 Days', '90 Days'] as const;

/** Section A - Personal Information */
export interface PersonalInformation {
  fullName: string;
  email: string;
  phoneNumber: string;
  dateOfBirth: string; // ISO date string (yyyy-mm-dd)
  gender: Gender | '';
  address: string;
  city: string;
  pinCode: string;
}

/** Section B - Educational Information */
export interface EducationalInformation {
  qualification: Qualification | '';
  specialization: string;
  collegeName: string;
  graduationYear: number | null;
  percentage: number | null;
}

/** Section C - Professional Information */
export interface ProfessionalInformation {
  jobRole: JobRole | '';
  experienceType: ExperienceType | '';
  yearsOfExperience: number | null;
  previousCompany: string;
  expectedSalary: number | null;
  preferredLocation: string;
  noticePeriod: string;
}

/** Section D - Account Information as typed in the form (includes secrets). */
export interface AccountInformation {
  username: string;
  password: string;
  confirmPassword: string;
  terms: boolean;
}

/** Account information as STORED by the service (secrets removed). */
export type StoredAccountInformation = Omit<AccountInformation, 'password' | 'confirmPassword'>;

export interface Skill {
  skillName: string;
  proficiency: ProficiencyLevel | '';
}

export interface Project {
  projectTitle: string;
  technologiesUsed: string;
  projectDescription: string;
  githubUrl: string;
}

/** Raw payload accepted by ApplicationService.addApplication(). */
export interface ApplicationPayload {
  personalInformation: PersonalInformation;
  educationalInformation: EducationalInformation;
  professionalInformation: ProfessionalInformation;
  accountInformation: AccountInformation;
  skills: Skill[];
  projects: Project[];
}

/** Application as stored / displayed (no password or confirmPassword). */
export interface Application {
  id: number;
  personalInformation: PersonalInformation;
  educationalInformation: EducationalInformation;
  professionalInformation: ProfessionalInformation;
  accountInformation: StoredAccountInformation;
  skills: Skill[];
  projects: Project[];
}

/** Helper used by the form to reset the skills FormArray. */
export function createSkill(): Skill {
  return { skillName: '', proficiency: '' };
}

/** Helper used by the form to reset the projects FormArray. */
export function createProject(): Project {
  return { projectTitle: '', technologiesUsed: '', projectDescription: '', githubUrl: '' };
}
