import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { EmployeeService } from '../../services/employee.service';
import { Employee, EmployeeStatus } from '../../models/employee.model';
import { EmployeeList } from '../employee-list/employee-list';

interface EmployeeFormModel {
  name: string;
  email: string;
  department: string;
  designation: string;
  salary: number | null;
  status: EmployeeStatus;
  joiningDate: string;
}

/**
 * Manage Employees page (/admin/employees, ADMIN only).
 * Hosts the inline Add / Edit form and reuses EmployeeList for display + Delete.
 */
@Component({
  selector: 'app-admin-employees',
  imports: [CommonModule, FormsModule, EmployeeList],
  templateUrl: './admin-employees.html',
  styleUrl: './admin-employees.css',
})
export class AdminEmployees {
  private readonly employeeService = inject(EmployeeService);
  private readonly route = inject(ActivatedRoute);

  readonly employees = this.employeeService.employees;
  readonly departments: string[] = [
    'Engineering',
    'Human Resources',
    'Sales',
    'Finance',
    'Marketing',
    'Operations',
    'Design',
  ];
  readonly statuses: EmployeeStatus[] = ['Active', 'On Leave', 'Inactive'];

  formModel: EmployeeFormModel = this.createEmptyForm();
  showForm = false;
  editingId: number | null = null;
  submitted = false;
  formError = '';
  message = '';

  constructor() {
    // Deep links from the Admin Dashboard: /admin/employees?add=1 or ?edit=<id>
    this.route.queryParamMap.subscribe((params) => {
      const editId = params.get('edit');
      const add = params.get('add');

      if (editId) {
        const employee = this.employeeService.getById(Number(editId));
        if (employee) {
          this.startEdit(employee);
          return;
        }
      }

      if (add) {
        this.startAdd();
      }
    });
  }

  startAdd(): void {
    this.formModel = this.createEmptyForm();
    this.editingId = null;
    this.showForm = true;
    this.submitted = false;
    this.formError = '';
    this.message = '';
    this.scrollToTop();
  }

  startEdit(employee: Employee): void {
    this.formModel = {
      name: employee.name,
      email: employee.email,
      department: employee.department,
      designation: employee.designation,
      salary: employee.salary,
      status: employee.status,
      joiningDate: employee.joiningDate,
    };
    this.editingId = employee.id;
    this.showForm = true;
    this.submitted = false;
    this.formError = '';
    this.message = '';
    this.scrollToTop();
  }

  cancelForm(): void {
    this.resetForm();
  }

  onSave(): void {
    this.submitted = true;
    this.formError = '';
    this.message = '';

    const form = this.formModel;
    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const designation = form.designation.trim();
    const salary = Number(form.salary);

    if (
      !name ||
      !email ||
      !form.department ||
      !designation ||
      form.salary === null ||
      form.salary === undefined ||
      isNaN(salary) ||
      salary <= 0 ||
      !form.status ||
      !form.joiningDate
    ) {
      this.formError = 'Please fill in all the required fields with valid values.';
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.formError = 'Please enter a valid email address.';
      return;
    }

    const duplicateEmail = this.employees().some(
      (employee) => employee.email.toLowerCase() === email && employee.id !== this.editingId,
    );
    if (duplicateEmail) {
      this.formError = 'An employee with this email address already exists.';
      return;
    }

    const payload = {
      name,
      email,
      department: form.department,
      designation,
      salary,
      status: form.status,
      joiningDate: form.joiningDate,
    };

    if (this.editingId !== null) {
      const existing = this.employeeService.getById(this.editingId);
      if (existing) {
        this.employeeService.updateEmployee({ ...existing, ...payload });
        this.message = `Employee "${name}" was updated successfully.`;
      }
      this.resetForm();
    } else {
      this.employeeService.addEmployee({ ...payload, tasks: [] });
      this.message = `Employee "${name}" was added successfully.`;
      this.resetForm();
    }
  }

  onDelete(employee: Employee): void {
    const confirmed = window.confirm(
      `Delete employee "${employee.name}" (${employee.email})? This cannot be undone.`,
    );
    if (!confirmed) {
      return;
    }

    this.employeeService.deleteEmployee(employee.id);
    this.message = `Employee "${employee.name}" was deleted.`;

    if (this.editingId === employee.id) {
      this.resetForm();
    }
  }

  dismissMessage(): void {
    this.message = '';
  }

  private resetForm(): void {
    this.formModel = this.createEmptyForm();
    this.editingId = null;
    this.showForm = false;
    this.submitted = false;
    this.formError = '';
  }

  private createEmptyForm(): EmployeeFormModel {
    return {
      name: '',
      email: '',
      department: '',
      designation: '',
      salary: null,
      status: 'Active',
      joiningDate: new Date().toISOString().substring(0, 10),
    };
  }

  private scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
