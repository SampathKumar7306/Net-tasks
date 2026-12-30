/**
 * EmployeeService
 * ---------------
 * Business logic for employee records: add, find, list, filter, payroll and
 * salary revisions. addEmployee() and updateSalary() are decorated with
 * @LogMethod so every call logs its arguments, completion and return value.
 *
 * Export style: both a named export and a default export are provided.
 *   import EmployeeService from "./services/EmployeeService";          // default
 *   import { EmployeeService } from "./services/EmployeeService";      // named
 */
import { LogMethod } from "../decorators/LogMethod";
import { Employee } from "../models/Employee";
import type { EmployeeFilter, UpdateSalaryResult } from "../types/EmployeeTypes";

export class EmployeeService {
    private employees: Employee[] = [];

    /**
     * Adds an employee after:
     *   1. validating the @Required fields (employeeId, name, email), and
     *   2. rejecting duplicate employee IDs.
     * Invalid input throws an Error, which @LogMethod logs and re-throws.
     */
    @LogMethod
    public addEmployee(employee: Employee): Employee {
        const validationErrors = employee.validateRequiredFields();
        if (validationErrors.length > 0) {
            throw new Error(`Employee validation failed: ${validationErrors.join("; ")}.`);
        }

        const normalisedId = employee.employeeId.trim().toUpperCase();
        const alreadyExists = this.employees.some((existing) => existing.employeeId.toUpperCase() === normalisedId);
        if (alreadyExists) {
            throw new Error(`Employee ID ${normalisedId} already exists in the company records.`);
        }

        // Normalise the stored values now that validation has passed.
        employee.employeeId = normalisedId;
        employee.name = employee.name.trim();
        employee.email = employee.email.trim();

        this.employees.push(employee);
        console.log(`[EmployeeService] Added ${employee.name} (${employee.employeeId}) as ${employee.role} with salary Rs.${employee.salary}.`);
        return employee;
    }

    /**
     * Revises an employee's salary. The new salary is assigned through the
     * Employee.salary setter, which rejects negative values. Returns an
     * UpdateSalaryResult object; effectiveFrom is optional.
     */
    @LogMethod
    public updateSalary(employeeId: string, newSalary: number, effectiveFrom?: string): UpdateSalaryResult {
        const employee = this.findEmployeeById(employeeId);
        if (employee === undefined) {
            throw new Error(`Employee with ID ${employeeId} was not found.`);
        }

        const previousSalary = employee.salary;
        employee.salary = newSalary; // setter throws for negative / non-finite values

        const result: UpdateSalaryResult = {
            employeeId: employee.employeeId,
            name: employee.name,
            previousSalary,
            newSalary: employee.salary,
        };
        if (effectiveFrom !== undefined) {
            result.effectiveFrom = effectiveFrom; // optional property
        }

        const effectiveText = effectiveFrom !== undefined ? ` effective from ${effectiveFrom}` : " with immediate effect";
        console.log(`[EmployeeService] Salary revised for ${employee.name} (${employee.employeeId}): Rs.${previousSalary} -> Rs.${employee.salary}${effectiveText}.`);
        return result;
    }

    /** Case-insensitive lookup by employee ID. */
    public findEmployeeById(employeeId: string): Employee | undefined {
        const key = employeeId.trim().toUpperCase();
        return this.employees.find((employee) => employee.employeeId.toUpperCase() === key);
    }

    /** Returns a shallow copy of the employee list. */
    public listEmployees(): Employee[] {
        return [...this.employees];
    }

    /** Returns every employee that satisfies the given predicate (function type). */
    public filterEmployees(predicate: EmployeeFilter): Employee[] {
        return this.employees.filter((employee) => predicate(employee));
    }

    /** Sum of all monthly salaries. */
    public getTotalPayroll(): number {
        return this.employees.reduce((total, employee) => total + employee.salary, 0);
    }

    public displayEmployees(): void {
        if (this.employees.length === 0) {
            console.log("[EmployeeService] No employees on record.");
            return;
        }
        console.log(`[EmployeeService] ${this.employees.length} employee(s) on record:`);
        this.employees.forEach((employee, index) => {
            console.log(`  ${index + 1}. ${employee.getSummary()}`);
        });
    }
}

export default EmployeeService;
