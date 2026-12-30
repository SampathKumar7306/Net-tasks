/**
 * Employee (named export)
 * -----------------------
 * - @LogClass  : logs when the Employee class is defined.
 * - @Required  : registers employeeId, name and email as required properties.
 * - @LogMethod : wraps updateEmail() so each call is logged.
 * - salary     : private field exposed through a validating getter/setter.
 */
import { LogClass } from "../decorators/LogClass";
import { LogMethod } from "../decorators/LogMethod";
import { Required, getRequiredFields } from "../decorators/Required";
import type { EmploymentStatus } from "../types/EmployeeTypes";

@LogClass
export class Employee {
    @Required
    public employeeId: string;

    @Required
    public name: string;

    @Required
    public email: string;

    public role: string;
    public status: EmploymentStatus;
    private _salary: number;

    constructor(employeeId: string, name: string, email: string, salary: number, role: string = "Employee") {
        this.employeeId = employeeId;
        this.name = name;
        this.email = email;
        this.role = role;
        this.status = "Active";
        this._salary = 0;
        this.salary = salary; // uses the setter, so a negative salary is rejected immediately
    }

    /** Salary getter. */
    public get salary(): number {
        return this._salary;
    }

    /** Salary setter with validation: a salary can never be negative. */
    public set salary(value: number) {
        if (!Number.isFinite(value) || value < 0) {
            throw new Error(`Invalid salary Rs.${value}: salary must be a non-negative number.`);
        }
        this._salary = value;
    }

    /** Required property names registered by @Required (for this employee's class). */
    public getRequiredFields(): string[] {
        return getRequiredFields(this);
    }

    /**
     * Validates every @Required property of this instance.
     * Logs a validation message for each failed field (and a success message
     * when everything is valid) and returns the list of validation errors.
     */
    public validateRequiredFields(): string[] {
        const errors: string[] = [];
        const fields = getRequiredFields(this);
        const record = this as unknown as Record<string, unknown>;

        if (fields.length === 0) {
            console.log(`[Validation] No @Required metadata is registered for ${this.constructor.name}.`);
            return errors;
        }

        for (const field of fields) {
            const value = record[field];
            const isMissing = value === undefined || value === null;
            const isEmpty = typeof value === "string" && value.trim() === "";

            if (isMissing || isEmpty) {
                const problem = isMissing ? "is missing (undefined/null)" : "is empty or whitespace-only";
                console.log(`[Validation] FAILED -> ${this.constructor.name}.${field} ${problem}. This field is required.`);
                errors.push(`${field} is required`);
            }
        }

        // Extra format check: an email that is present must look like an email address.
        const emailValue = record["email"];
        if (typeof emailValue === "string" && emailValue.trim() !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue.trim())) {
            console.log(`[Validation] FAILED -> ${this.constructor.name}.email "${emailValue}" is not a valid email address.`);
            errors.push("email must be a valid email address");
        }

        if (errors.length === 0) {
            console.log(
                `[Validation] PASSED -> ${this.constructor.name} "${this.employeeId}" has all required fields (${fields.join(", ")}).`
            );
        }

        return errors;
    }

    /** Decorated method: updates the email after validating the new value. */
    @LogMethod
    public updateEmail(newEmail: string): void {
        const cleanedEmail = newEmail.trim();
        if (cleanedEmail === "") {
            throw new Error("Email cannot be empty.");
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedEmail)) {
            throw new Error(`"${newEmail}" is not a valid email address.`);
        }
        this.email = cleanedEmail;
        console.log(`[Employee] Email updated for ${this.name} -> ${this.email}`);
    }

    /** One-line summary; Manager overrides this to add team information. */
    public getSummary(): string {
        return `${this.employeeId} | ${this.name} | ${this.email} | ${this.role} | ${this.status} | Salary: Rs.${this.salary}`;
    }
}
