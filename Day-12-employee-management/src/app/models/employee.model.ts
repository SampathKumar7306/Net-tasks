export type Role = 'ADMIN' | 'EMPLOYEE';

/** Logged-in user information stored in localStorage under the key `authUser`. */
export interface AuthUser {
  name: string;
  email: string;
  role: Role;
}

export type EmployeeStatus = 'Active' | 'On Leave' | 'Inactive';

export type TaskStatus = 'Pending' | 'In Progress' | 'Completed';

export type TaskPriority = 'High' | 'Medium' | 'Low';

export interface TaskItem {
  id: number;
  title: string;
  description: string;
  priority: TaskPriority;
  dueDate: string; // ISO date string (yyyy-MM-dd)
  status: TaskStatus;
}

export interface Employee {
  id: number;
  name: string;
  email: string;
  department: string;
  designation: string;
  salary: number;
  status: EmployeeStatus;
  joiningDate: string; // ISO date string (yyyy-MM-dd)
  tasks: TaskItem[];
}
