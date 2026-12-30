import { CommonModule, CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { combineLatest, startWith } from 'rxjs';
import { Application, JOB_ROLES } from '../../models/application.model';
import { ExperienceLabelPipe } from '../../pipes/experience-label.pipe';
import { ApplicationService } from '../../services/application.service';

@Component({
  selector: 'app-applications-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, CurrencyPipe, ExperienceLabelPipe],
  templateUrl: './applications-list.html',
})
export class ApplicationsList implements OnInit {
  private readonly applicationService = inject(ApplicationService);
  private readonly destroyRef = inject(DestroyRef);

  /**
   * Search and role filter are plain Reactive Forms FormControls (no ngModel anywhere).
   * [formControl] binds them to the search input and the role <select>.
   */
  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly roleFilterControl = new FormControl('', { nonNullable: true });

  readonly jobRoles = JOB_ROLES;

  /** All applications from the service. */
  applications: Application[] = [];

  /** Applications after applying the name search + job role filter. */
  filteredApplications: Application[] = [];

  /** Feedback shown after a delete. */
  alertMessage = '';

  ngOnInit(): void {
    this.applications = this.applicationService.getAllApplications();
    this.applyFilters();

    // Re-filter whenever the search text or the selected job role changes.
    combineLatest([
      this.searchControl.valueChanges.pipe(startWith(this.searchControl.value)),
      this.roleFilterControl.valueChanges.pipe(startWith(this.roleFilterControl.value)),
    ])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.applyFilters());
  }

  get hasActiveFilters(): boolean {
    return this.searchControl.value.trim() !== '' || this.roleFilterControl.value !== '';
  }

  get isListEmpty(): boolean {
    return this.applications.length === 0;
  }

  clearFilters(): void {
    this.searchControl.setValue('');
    this.roleFilterControl.setValue('');
  }

  dismissAlert(): void {
    this.alertMessage = '';
  }

  /** Deletes an application through the service and refreshes the list. */
  deleteApplication(application: Application): void {
    const name = application.personalInformation.fullName;
    const confirmed = globalThis.confirm(
      `Delete application #${application.id} for ${name}? This action cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    this.applicationService.deleteApplication(application.id);
    this.applications = this.applicationService.getAllApplications();
    this.applyFilters();
    this.alertMessage = `Application #${application.id} for ${name} was deleted successfully.`;
  }

  private applyFilters(): void {
    const searchTerm = this.searchControl.value.trim().toLowerCase();
    const selectedRole = this.roleFilterControl.value;

    this.filteredApplications = this.applications.filter((application) => {
      const matchesName =
        searchTerm === '' || application.personalInformation.fullName.toLowerCase().includes(searchTerm);
      const matchesRole = selectedRole === '' || application.professionalInformation.jobRole === selectedRole;
      return matchesName && matchesRole;
    });
  }
}
