import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { EmployeeService } from '../../services/employee.service';
import { Employee } from '../../models/employee.model';
import { EmployeeList } from '../employee-list/employee-list';

@Component({
  selector: 'app-admin-dashboard',
  imports: [CommonModule, RouterLink, EmployeeList],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
})
export class AdminDashboard {
  readonly auth = inject(AuthService);
  private readonly employeeService = inject(EmployeeService);
  private readonly router = inject(Router);

  readonly employees = this.employeeService.employees;

  readonly totalEmployees = computed(() => this.employees().length);
  readonly activeEmployees = computed(
    () => this.employees().filter((employee) => employee.status === 'Active').length,
  );
  readonly onLeaveEmployees = computed(
    () => this.employees().filter((employee) => employee.status === 'On Leave').length,
  );
  readonly totalDepartments = computed(
    () => new Set(this.employees().map((employee) => employee.department)).size,
  );
  readonly totalPayroll = computed(() =>
    this.employees().reduce((sum, employee) => sum + employee.salary, 0),
  );

  /** "Add" opens the inline form on the Manage Employees page. */
  goToAdd(): void {
    this.router.navigate(['/admin/employees'], { queryParams: { add: 1 } });
  }

  /** "Edit" opens the Manage Employees page with the selected employee pre-filled. */
  goToEdit(employee: Employee): void {
    this.router.navigate(['/admin/employees'], { queryParams: { edit: employee.id } });
  }

  onDelete(employee: Employee): void {
    const confirmed = window.confirm(
      `Delete employee "${employee.name}" (${employee.email})? This cannot be undone.`,
    );
    if (confirmed) {
      this.employeeService.deleteEmployee(employee.id);
    }
  }
}
