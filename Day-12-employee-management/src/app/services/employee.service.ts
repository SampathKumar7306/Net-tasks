import { Injectable, signal } from '@angular/core';
import { Employee } from '../models/employee.model';
import { INITIAL_EMPLOYEES } from '../data/employees';

/**
 * In-memory store for employees (shared by the admin dashboard,
 * the manage-employees page and the employee dashboard).
 */
@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private readonly _employees = signal<Employee[]>(
    INITIAL_EMPLOYEES.map((employee) => ({
      ...employee,
      tasks: employee.tasks.map((task) => ({ ...task })),
    })),
  );

  readonly employees = this._employees.asReadonly();

  addEmployee(data: Omit<Employee, 'id'>): Employee {
    const current = this._employees();
    const nextId = current.reduce((max, employee) => Math.max(max, employee.id), 0) + 1;
    const employee: Employee = { ...data, id: nextId };
    this._employees.set([...current, employee]);
    return employee;
  }

  updateEmployee(updated: Employee): void {
    this._employees.update((list) =>
      list.map((employee) =>
        employee.id === updated.id
          ? { ...updated, tasks: updated.tasks ?? employee.tasks }
          : employee,
      ),
    );
  }

  deleteEmployee(id: number): void {
    this._employees.update((list) => list.filter((employee) => employee.id !== id));
  }

  getById(id: number): Employee | undefined {
    return this._employees().find((employee) => employee.id === id);
  }

  getByEmail(email: string): Employee | undefined {
    const normalized = email.trim().toLowerCase();
    return this._employees().find((employee) => employee.email.toLowerCase() === normalized);
  }
}
