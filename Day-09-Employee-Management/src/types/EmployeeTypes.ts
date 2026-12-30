/**
 * Shared types for the Employee Management application.
 * Demonstrates type aliases, union types, function types, interfaces and
 * optional properties.
 */
import type { Employee } from "../models/Employee";

/** Type alias for a union of string literals describing employment status. */
export type EmploymentStatus = "Active" | "On Leave" | "Resigned";

/** Type alias for a union of salary bands. */
export type SalaryBand = "Junior" | "Mid" | "Senior";

/** Type alias for a function that takes typed parameters and returns a number. */
export type SalaryCalculator = (baseSalary: number, bonusPercent: number) => number;

/** Type alias for a predicate function used to filter employees. */
export type EmployeeFilter = (employee: Employee) => boolean;

/** Interface with an optional property (postalCode). */
export interface Address {
    city: string;
    state: string;
    postalCode?: string;
}

/** Interface describing a read-only view of an employee record. */
export interface EmployeeSummary {
    employeeId: string;
    name: string;
    department: string;
    role: string;
    status: EmploymentStatus;
    address?: Address;
}

/** Interface returned by updateSalary(); effectiveFrom is optional. */
export interface UpdateSalaryResult {
    employeeId: string;
    name: string;
    previousSalary: number;
    newSalary: number;
    effectiveFrom?: string;
}
