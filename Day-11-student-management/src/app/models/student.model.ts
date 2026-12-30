/** Department codes offered by the institution. */
export type DepartmentCode = 'CSE' | 'ECE' | 'IT' | 'MECH';

/** Static information about an academic department. */
export interface DepartmentInfo {
  code: DepartmentCode;
  name: string;
  description: string;
}

/** A single student record rendered by the StudentCard and StudentDetails components. */
export interface Student {
  id: number;
  name: string;
  rollNumber: string;
  department: DepartmentCode;
  year: number;
  cgpa: number;
  email: string;
  phone: string;
  profileImage: string;
  address: string;
  bio: string;
  skills: string[];
  achievements: string[];
}
