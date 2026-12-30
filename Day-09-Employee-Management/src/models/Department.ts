/**
 * Department (default export)
 * ---------------------------
 * A department has a list of employees. Imported in main.ts and Manager.ts with
 * a default import:  import Department from "./Department";
 */
import { Employee } from "./Employee";

export default class Department {
    private employees: Employee[] = [];

    constructor(
        public readonly departmentId: string,
        public name: string,
        public location: string = "Hyderabad"
    ) {}

    /** Links an employee to this department (a department can have many employees). */
    public addEmployee(employee: Employee): void {
        if (this.employees.some((member) => member.employeeId === employee.employeeId)) {
            console.log(`[Department] ${employee.name} (${employee.employeeId}) is already part of the ${this.name} department.`);
            return;
        }
        this.employees.push(employee);
        console.log(`[Department] ${employee.name} (${employee.employeeId}) assigned to ${this.name} department, ${this.location}.`);
    }

    public getEmployees(): Employee[] {
        return [...this.employees];
    }

    public getEmployeeCount(): number {
        return this.employees.length;
    }

    public getAverageSalary(): number {
        if (this.employees.length === 0) {
            return 0;
        }
        const totalSalary = this.employees.reduce((total, employee) => total + employee.salary, 0);
        return Math.round((totalSalary / this.employees.length) * 100) / 100;
    }

    public displayDepartment(): void {
        console.log(
            `\n[Department] ${this.name} (${this.departmentId}) - ${this.location} | ${this.employees.length} employee(s) | Average salary: Rs.${this.getAverageSalary()}`
        );
        this.employees.forEach((employee, index) => {
            console.log(`  ${index + 1}. ${employee.getSummary()}`);
        });
    }
}
