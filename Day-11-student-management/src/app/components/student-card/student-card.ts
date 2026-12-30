import { DecimalPipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Student } from '../../models/student.model';

/**
 * Reusable presentational card.
 * The parent (Students page) passes each student through the `student` input.
 */
@Component({
  selector: 'app-student-card',
  imports: [RouterLink, DecimalPipe],
  templateUrl: './student-card.html',
  styleUrl: './student-card.css',
})
export class StudentCard {
  @Input({ required: true }) student!: Student;

  /** Maps the department to a CSS class that sets the card's accent colour. */
  get departmentClass(): string {
    return `dept-${this.student.department.toLowerCase()}`;
  }

  /** Replaces a broken remote profile image with the bundled placeholder. */
  onImageError(event: Event): void {
    const image = event.target as HTMLImageElement;
    const fallback = 'images/avatar-placeholder.svg';
    if (!image.src.endsWith(fallback)) {
      image.src = fallback;
    }
  }
}
