import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Appointment, DEPARTMENTS } from '../../models/appointment.model';
import { AppointmentCard } from '../appointment-card/appointment-card';

@Component({
  selector: 'app-appointment-list',
  imports: [CommonModule, FormsModule, AppointmentCard],
  templateUrl: './appointment-list.html',
  styleUrl: './appointment-list.css',
})
export class AppointmentList {
  /** Appointments received from the parent Appointments component. */
  @Input() appointments: Appointment[] = [];

  /** Forwards a cancellation request up to the parent component. */
  @Output() cancelAppointment = new EventEmitter<number>();

  readonly departments = DEPARTMENTS;

  // Two-way bound filter controls ([(ngModel)]).
  searchTerm = '';
  selectedDepartment = 'All';

  /** Appointments filtered by patient name (case-insensitive) and department. */
  get filteredAppointments(): Appointment[] {
    const term = this.searchTerm.trim().toLowerCase();

    return this.appointments.filter((appointment) => {
      const matchesName = term === '' || appointment.patientName.toLowerCase().includes(term);
      const matchesDepartment =
        this.selectedDepartment === 'All' || appointment.department === this.selectedDepartment;

      return matchesName && matchesDepartment;
    });
  }

  get hasActiveFilters(): boolean {
    return this.searchTerm.trim() !== '' || this.selectedDepartment !== 'All';
  }

  onCancel(id: number): void {
    this.cancelAppointment.emit(id);
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedDepartment = 'All';
  }

  trackByAppointmentId(_index: number, appointment: Appointment): number {
    return appointment.id;
  }
}
