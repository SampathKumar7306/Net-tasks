import { AuthUser, Employee } from '../models/employee.model';

/**
 * Static login accounts (practice only - never hardcode credentials in a real app).
 *   admin@gmail.com    / Admin@123     -> ADMIN
 *   employee@gmail.com / Employee@123  -> EMPLOYEE
 */
export const STATIC_USERS: AuthUser[] = [
  { name: 'Aarav Mehta', email: 'admin@gmail.com', role: 'ADMIN' },
  { name: 'Rahul Sharma', email: 'employee@gmail.com', role: 'EMPLOYEE' },
];

/** Passwords keyed by e-mail address. */
export const CREDENTIALS: Record<string, string> = {
  'admin@gmail.com': 'Admin@123',
  'employee@gmail.com': 'Employee@123',
};

/** Initial employee records used by the admin dashboard and employee dashboard. */
export const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: 1,
    name: 'Priya Nair',
    email: 'priya.nair@company.com',
    department: 'Engineering',
    designation: 'Senior Software Engineer',
    salary: 95000,
    status: 'Active',
    joiningDate: '2021-04-12',
    tasks: [
      {
        id: 201,
        title: 'Design system architecture review',
        description: 'Review the proposed module boundaries and share improvement suggestions.',
        priority: 'High',
        dueDate: '2027-01-05',
        status: 'In Progress',
      },
      {
        id: 202,
        title: 'Mentor new joiners',
        description: 'Conduct onboarding sessions for the two new graduate engineers.',
        priority: 'Low',
        dueDate: '2027-01-12',
        status: 'Pending',
      },
    ],
  },
  {
    id: 2,
    name: 'Rahul Sharma',
    email: 'employee@gmail.com',
    department: 'Engineering',
    designation: 'Software Engineer',
    salary: 65000,
    status: 'Active',
    joiningDate: '2023-01-09',
    tasks: [
      {
        id: 101,
        title: 'Implement login page UI',
        description: 'Build the login form with validation and error messages as per the approved design.',
        priority: 'High',
        dueDate: '2026-12-30',
        status: 'In Progress',
      },
      {
        id: 102,
        title: 'Fix dashboard responsive layout',
        description: 'Resolve layout issues on the admin dashboard for mobile and tablet screens.',
        priority: 'High',
        dueDate: '2026-12-31',
        status: 'Pending',
      },
      {
        id: 103,
        title: 'Write unit tests for auth guard',
        description: 'Add test cases covering unauthenticated, wrong-role and allowed-role navigation.',
        priority: 'Medium',
        dueDate: '2027-01-03',
        status: 'Pending',
      },
      {
        id: 104,
        title: 'Code review for employee list',
        description: 'Review the reusable employee list component and share feedback with the team.',
        priority: 'Medium',
        dueDate: '2026-12-24',
        status: 'Completed',
      },
      {
        id: 105,
        title: 'Update API integration docs',
        description: 'Document the endpoints used by the employee module for the new joiners.',
        priority: 'Low',
        dueDate: '2026-12-20',
        status: 'Completed',
      },
    ],
  },
  {
    id: 3,
    name: 'Sneha Patil',
    email: 'sneha.patil@company.com',
    department: 'Human Resources',
    designation: 'HR Manager',
    salary: 58000,
    status: 'On Leave',
    joiningDate: '2020-08-17',
    tasks: [],
  },
  {
    id: 4,
    name: 'Vikram Singh',
    email: 'vikram.singh@company.com',
    department: 'Sales',
    designation: 'Sales Executive',
    salary: 45000,
    status: 'Active',
    joiningDate: '2022-11-01',
    tasks: [],
  },
  {
    id: 5,
    name: 'Ananya Iyer',
    email: 'ananya.iyer@company.com',
    department: 'Finance',
    designation: 'Financial Analyst',
    salary: 60000,
    status: 'Active',
    joiningDate: '2021-06-21',
    tasks: [],
  },
  {
    id: 6,
    name: 'Karan Verma',
    email: 'karan.verma@company.com',
    department: 'Marketing',
    designation: 'Marketing Specialist',
    salary: 52000,
    status: 'Inactive',
    joiningDate: '2019-03-04',
    tasks: [],
  },
  {
    id: 7,
    name: 'Meera Joshi',
    email: 'meera.joshi@company.com',
    department: 'Engineering',
    designation: 'QA Engineer',
    salary: 50000,
    status: 'Active',
    joiningDate: '2024-02-19',
    tasks: [
      {
        id: 301,
        title: 'Regression testing for release 2.4',
        description: 'Execute the regression suite and log defects in the tracking tool.',
        priority: 'High',
        dueDate: '2027-01-02',
        status: 'Pending',
      },
      {
        id: 302,
        title: 'Automate smoke test cases',
        description: 'Convert the manual smoke checklist into automated end-to-end tests.',
        priority: 'Medium',
        dueDate: '2027-01-10',
        status: 'In Progress',
      },
    ],
  },
];
