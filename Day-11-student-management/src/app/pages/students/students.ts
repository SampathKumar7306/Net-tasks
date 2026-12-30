import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { StudentCard } from '../../components/student-card/student-card';
import { DEPARTMENTS, STUDENTS } from '../../data/students';

/**
 * Students page (route: /students).
 * Reads the optional `department` query parameter, e.g. /students?department=CSE,
 * and displays the matching students through the reusable StudentCard component.
 */
@Component({
  selector: 'app-students',
  imports: [RouterLink, StudentCard],
  templateUrl: './students.html',
  styleUrl: './students.css',
})
export class Students {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly allStudents = STUDENTS;
  readonly departments = DEPARTMENTS;
  readonly totalStudents = STUDENTS.length;

  /** Department code from the query parameter; null means "show all". */
  readonly department = signal<string | null>(null);

  /** Human-readable label for the active department filter. */
  readonly activeDepartment = computed(() => {
    const code = this.department();
    if (!code) {
      return null;
    }
    return (
      this.departments.find((dept) => dept.code === code) ?? {
        code,
        name: 'Unknown department',
      }
    );
  });

  /** Filtered list - re-computed automatically whenever the query parameter changes. */
  readonly filteredStudents = computed(() => {
    const code = this.department();
    return code ? this.allStudents.filter((student) => student.department === code) : this.allStudents;
  });

  constructor() {
    // queryParamMap emits again whenever the query parameters change (e.g. CSE -> ECE),
    // so the same component instance reacts without a full reload.
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const value = (params.get('department') ?? '').trim().toUpperCase();
        this.department.set(value || null);
      });
  }
}
