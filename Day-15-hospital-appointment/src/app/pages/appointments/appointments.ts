import { Component, ViewChild } from '@angular/core';
import { AppointmentForm } from '../../components/appointment-form/appointment-form';
import { AppointmentList } from '../../components/appointment-list/appointment-list';
import { AppointmentSummary } from '../../components/appointment-summary/appointment-summary';
import { Appointment, AppointmentDraft } from '../../models/appointment.model';

@Component({
  selector: 'app-appointments',
  imports: [AppointmentForm, AppointmentList, AppointmentSummary],
  templateUrl: './appointments.html',
  styleUrl: './appointments.css',
})
export class Appointments {
  /** Single source of truth for booked appointments. */
  appointments: Appointment[] = [];

  /** Banner message shown in the list column after booking. */
  lastBookingMessage = '';

  private nextId = 1;

  /** Access to the child AppointmentForm so its public methods can be called. */
  @ViewChild(AppointmentForm) private appointmentForm?: AppointmentForm;

  /** Handles the child form's `booked` event and assigns id/status. */
  onAppointmentBooked(draft: AppointmentDraft): void {
    const appointment: Appointment = {
      ...draft,
      id: this.nextId++,
      status: 'Confirmed',
    };

    // Immutable update: newest appointment first.
    this.appointments = [appointment, ...this.appointments];

    this.lastBookingMessage =
      `Appointment #${appointment.id} confirmed for ${appointment.patientName} — ` +
      `${appointment.department} with ${appointment.doctorName} on ${appointment.appointmentDate} at ${appointment.appointmentTime}.`;
  }

  /** Handles the `cancelAppointment` event forwarded by the list. */
  onCancelAppointment(id: number): void {
    const target = this.appointments.find((appointment) => appointment.id === id);

    if (!target || target.status === 'Cancelled') {
      return;
    }

    // Immutable update: replace the matching appointment with a cancelled copy.
    this.appointments = this.appointments.map((appointment) =>
      appointment.id === id ? { ...appointment, status: 'Cancelled' as const } : appointment,
    );

    this.lastBookingMessage = '';
  }

  /** Parent -> child method call through @ViewChild (reset form). */
  clearAppointmentForm(): void {
    this.lastBookingMessage = '';
    this.appointmentForm?.resetAppointmentForm();
  }

  /** Parent -> child method call through @ViewChild (focus patient name input). */
  focusPatientName(): void {
    this.appointmentForm?.focusPatientName();
  }
}
