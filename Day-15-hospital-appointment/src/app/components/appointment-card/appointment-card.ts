import { NgClass } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Appointment } from '../../models/appointment.model';

@Component({
  selector: 'app-appointment-card',
  imports: [NgClass],
  templateUrl: './appointment-card.html',
  styleUrl: './appointment-card.css',
})
export class AppointmentCard {
  /** Appointment to display; provided by the parent AppointmentList. */
  @Input({ required: true }) appointment!: Appointment;

  /** Emits the appointment id when the Cancel button is clicked. */
  @Output() cancel = new EventEmitter<number>();

  onCancelClick(): void {
    if (this.appointment.status === 'Cancelled') {
      return;
    }

    this.cancel.emit(this.appointment.id);
  }
}
