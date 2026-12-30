/**
 * Manager (named export)
 * ----------------------
 * Manager extends Employee, so it inherits the @Required metadata registered on
 * employeeId, name and email (getRequiredFields walks the prototype chain) and
 * reuses the salary accessors and validation logic.
 */
import { Employee } from "./Employee";
import Department from "./Department";

export class Manager extends Employee {
    public teamSize: number;
    public department: Department;

    constructor(
        employeeId: string,
        name: string,
        email: string,
        salary: number,
        department: Department,
        teamSize: number
    ) {
        super(employeeId, name, email, salary, "Manager");
        this.department = department;
        this.teamSize = teamSize;
    }

    /** Real-time example: a manager conducts a performance review with a team member. */
    public conductReview(employee: Employee): void {
        console.log(
            `[Manager] ${this.name} (Manager of ${this.department.name}) is conducting a performance review with ${employee.name} (${employee.employeeId}).`
        );
    }

    public getTeamSummary(): string {
        return `${this.name} manages ${this.teamSize} team member(s) in the ${this.department.name} department (${this.department.location}).`;
    }

    /** Overrides Employee.getSummary() to include team information. */
    public override getSummary(): string {
        return `${super.getSummary()} | Team size: ${this.teamSize} | Department: ${this.department.name}`;
    }
}
