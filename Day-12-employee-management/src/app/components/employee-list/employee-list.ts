import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Employee, EmployeeStatus } from '../../models/employee.model';

/**
 * Reusable employee list (Bootstrap table).
 * Used on the Admin Dashboard (read + quick actions) and on the
 * Manage Employees page (full add / edit / delete).
 */
@Component({
  selector: 'app-employee-list',
  imports: [CommonModule],
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.css',
})
export class EmployeeList {
  @Input() employees: Employee[] = [];
  @Input() showActions = true;
  @Input() addLabel = 'Add Employee';
  @Input() title = 'Employee Directory';

  @Output() add = new EventEmitter<void>();
  @Output() edit = new EventEmitter<Employee>();
  @Output() delete = new EventEmitter<Employee>();

  trackById(_index: number, employee: Employee): number {
    return employee.id;
  }

  employeeCode(id: number): string {
    return 'EMP' + id.toString().padStart(3, '0');
  }

  statusClass(status: EmployeeStatus): string {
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
}
