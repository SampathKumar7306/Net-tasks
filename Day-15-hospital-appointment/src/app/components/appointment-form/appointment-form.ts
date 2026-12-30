import { Component, ElementRef, EventEmitter, Output, ViewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { NoPastDateDirective } from '../../directives/no-past-date.directive';
import {
  AppointmentDraft,
  DEPARTMENTS,
  DOCTORS_BY_DEPARTMENT,
} from '../../models/appointment.model';
import { toIsoDate } from '../../utils/date.utils';

@Component({
  selector: 'app-appointment-form',
  imports: [FormsModule, NoPastDateDirective],
  templateUrl: './appointment-form.html',
  styleUrl: './appointment-form.css',
})
export class AppointmentForm {
  /** Template-driven form instance (#appointmentForm="ngForm"). */
  @ViewChild('appointmentForm') private form?: NgForm;

  /** Reference to the patient name input, used by focusPatientName(). */
  @ViewChild('patientNameInput') private patientNameInput?: ElementRef<HTMLInputElement>;

  /** Emits a validated appointment draft to the parent component. */
  @Output() booked = new EventEmitter<AppointmentDraft>();

  readonly departments = DEPARTMENTS;
  /** Earliest selectable date (YYYY-MM-DD); bound with [min]="today". */
  readonly today = toIsoDate(new Date());

  // Two-way bound form model. The "Model" suffix keeps these names distinct
  // from the template reference variables (#patientName="ngModel", etc.).
  patientNameModel = '';
  emailModel = '';
  phoneModel = '';
  ageModel: number | null = null;
  genderModel = '';
  departmentModel = '';
  doctorNameModel = '';
  appointmentDateModel = '';
  appointmentTimeModel = '';
  reasonModel = '';
  termsModel = false;

  /** Set when a submit was attempted; reveals validation feedback. */
  submitted = false;

  /** Local confirmation message shown after a successful booking. */
  bookingSuccess = false;
  lastBookingName = '';

  /** Doctors that belong to the currently selected department. */
  get availableDoctors(): string[] {
    return DOCTORS_BY_DEPARTMENT[this.departmentModel] ?? [];
  }

  /** Number of controls that currently fail validation. */
  get invalidControlCount(): number {
    if (!this.form) {
      return 0;
    }

    return Object.values(this.form.controls).filter((control) => control.invalid).length;
  }

  /**
   * True when the form is invalid and the user has already interacted with it,
   * or an invalid submit was attempted. Drives the form-level warning alert.
   */
  get showIncompleteAlert(): boolean {
    const form = this.form;

    if (!form) {
      return false;
    }

    return form.invalid === true && (this.submitted || form.dirty === true || form.touched === true);
  }

  /** Resets the dependent doctor field whenever the department changes. */
  onDepartmentChange(): void {
    this.doctorNameModel = '';
  }

  /**
   * Handles the template-driven form submission.
   * Valid data is emitted through `booked`; the form is then cleared.
   */
  onSubmit(form: NgForm): void {
    this.submitted = true;

    if (form.invalid || !this.termsModel) {
      // Reveal every validation message so the user can see what is missing.
      Object.values(form.controls).forEach((control) => control.markAsTouched());
      return;
    }

    const draft: AppointmentDraft = {
      patientName: this.patientNameModel.trim(),
      email: this.emailModel.trim(),
      phone: this.phoneModel.trim(),
      age: Number(this.ageModel ?? 0),
      gender: this.genderModel,
      department: this.departmentModel,
      doctorName: this.doctorNameModel,
      appointmentDate: this.appointmentDateModel,
      appointmentTime: this.appointmentTimeModel,
      reason: this.reasonModel.trim(),
    };

    this.booked.emit(draft);

    this.submitted = false;
    this.bookingSuccess = true;
    this.lastBookingName = draft.patientName;
    this.clearForm();
  }

  /** Public API called by the parent component through @ViewChild. */
  resetAppointmentForm(): void {
    this.submitted = false;
    this.bookingSuccess = false;
    this.lastBookingName = '';
    this.clearForm();
  }

  /** Public API called by the parent component through @ViewChild. */
  focusPatientName(): void {
    this.patientNameInput?.nativeElement.focus();
  }

  /**
   * Clears Angular form state (values, validity, touched/dirty flags) and the
   * bound component model so the department-dependent doctor list resets too.
   */
  private clearForm(): void {
    this.form?.resetForm({
      patientName: '',
      email: '',
      phone: '',
      age: null,
      gender: '',
      department: '',
      doctorName: '',
      appointmentDate: '',
      appointmentTime: '',
      reason: '',
      termsAccepted: false,
    });

    this.patientNameModel = '';
    this.emailModel = '';
    this.phoneModel = '';
    this.ageModel = null;
    this.genderModel = '';
    this.departmentModel = '';
    this.doctorNameModel = '';
    this.appointmentDateModel = '';
    this.appointmentTimeModel = '';
    this.reasonModel = '';
    this.termsModel = false;
  }
}
