import { DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { STUDENTS } from '../../data/students';
import { Student } from '../../models/student.model';

/**
 * Student details page (dynamic route: /students/:id).
 * The id is read from the route parameters with ActivatedRoute. Because the
 * parameter is consumed as an observable, navigating from /students/101 to
 * /students/102 (same component instance) still refreshes the view.
 */
@Component({
  selector: 'app-student-details',
  imports: [RouterLink, DecimalPipe],
  templateUrl: './student-details.html',
  styleUrl: './student-details.css',
})
export class StudentDetails {
  private readonly route = inject(ActivatedRoute);

  /** Current :id route parameter as a signal. */
  readonly idParam = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id'))),
    { initialValue: this.route.snapshot.paramMap.get('id') },
  );

  /** The matching student record, or undefined when the id is unknown. */
  readonly student = computed<Student | undefined>(() => {
    const id = Number(this.idParam());
    return STUDENTS.find((item) => item.id === id);
  });

  /** Replaces a broken remote profile image with the bundled placeholder. */
  onImageError(event: Event): void {
    const image = event.target as HTMLImageElement;
    const fallback = 'images/avatar-placeholder.svg';
    if (!image.src.endsWith(fallback)) {
      image.src = fallback;
    }
  }
}
