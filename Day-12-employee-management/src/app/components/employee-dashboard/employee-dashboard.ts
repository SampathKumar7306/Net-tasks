import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { EmployeeService } from '../../services/employee.service';
import {
  Employee,
  EmployeeStatus,
  TaskItem,
  TaskPriority,
} from '../../models/employee.model';

@Component({
  selector: 'app-employee-dashboard',
  imports: [CommonModule],
  templateUrl: './employee-dashboard.html',
  styleUrl: './employee-dashboard.css',
})
export class EmployeeDashboard {
  readonly auth = inject(AuthService);
  private readonly employeeService = inject(EmployeeService);

  readonly user = this.auth.currentUser;

  /** Employee profile record that matches the logged-in user's email. */
  readonly employee = computed<Employee | undefined>(() => {
    const email = this.user()?.email;
    return email ? this.employeeService.getByEmail(email) : undefined;
  });

  readonly tasks = computed<TaskItem[]>(() => this.employee()?.tasks ?? []);
  readonly totalTasks = computed(() => this.tasks().length);
  readonly pendingTasks = computed(
    () => this.tasks().filter((task) => task.status === 'Pending').length,
  );
  readonly inProgressTasks = computed(
    () => this.tasks().filter((task) => task.status === 'In Progress').length,
  );
  readonly completedTasks = computed(
    () => this.tasks().filter((task) => task.status === 'Completed').length,
  );
  readonly progressPercent = computed(() => {
    const total = this.totalTasks();
    return total === 0 ? 0 : Math.round((this.completedTasks() / total) * 100);
  });

  trackByTaskId(_index: number, task: TaskItem): number {
    return task.id;
  }

  employeeCode(id: number): string {
    return 'EMP' + id.toString().padStart(3, '0');
  }

  taskCode(id: number): string {
    return 'TASK-' + id;
  }

  initials(name: string): string {
    return name
      .split(' ')
      .filter((part) => part.length > 0)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  }

  employeeStatusClass(status: EmployeeStatus): string {
    switch (status) {
      case 'Active':
        return 'bg-success';
      case 'On Leave':
        return 'bg-warning text-dark';
      case 'Inactive':
        return 'bg-secondary';
      default:
        return 'bg-secondary';
    }
  }

  priorityClass(priority: TaskPriority): string {
    switch (priority) {
      case 'High':
        return 'bg-danger';
      case 'Medium':
        return 'bg-warning text-dark';
      case 'Low':
        return 'bg-light text-dark border';
      default:
        return 'bg-secondary';
    }
  }
}
