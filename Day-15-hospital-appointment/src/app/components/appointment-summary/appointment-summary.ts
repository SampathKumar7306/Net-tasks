import { Component, Input } from '@angular/core';
import { Appointment, AppointmentStatus } from '../../models/appointment.model';

@Component({
  selector: 'app-appointment-summary',
  templateUrl: './appointment-summary.html',
  styleUrl: './appointment-summary.css',
})
export class AppointmentSummary {
  /** Appointments received from the parent Appointments component. */
  @Input() appointments: Appointment[] = [];

  get total(): number {
    return this.appointments.length;
  }

  get confirmed(): number {
    return this.countByStatus('Confirmed');
  }

  get cancelled(): number {
    return this.countByStatus('Cancelled');
  }

  private countByStatus(status: AppointmentStatus): number {
    return this.appointments.filter((appointment) => appointment.status === status).length;
  }
}
