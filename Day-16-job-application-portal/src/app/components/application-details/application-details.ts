import { CommonModule, CurrencyPipe, DatePipe, UpperCasePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Application } from '../../models/application.model';
import { ExperienceLabelPipe } from '../../pipes/experience-label.pipe';
import { ApplicationService } from '../../services/application.service';

@Component({
  selector: 'app-application-details',
  standalone: true,
  imports: [CommonModule, RouterLink, CurrencyPipe, DatePipe, UpperCasePipe, ExperienceLabelPipe],
  templateUrl: './application-details.html',
})
export class ApplicationDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly applicationService = inject(ApplicationService);
  private readonly destroyRef = inject(DestroyRef);

  application: Application | undefined;
  /** The id from the route, kept for the "not found" alert message. */
  requestedId: string | null = null;
  /** True while the route param has not been read yet. */
  loading = true;

  ngOnInit(): void {
    // Read the :id route parameter from ActivatedRoute.
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.requestedId = params.get('id');
      const id = Number(this.requestedId);

      // getApplicationById() returns undefined when the id is unknown (or not a number).
      this.application =
        this.requestedId !== null && Number.isInteger(id) ? this.applicationService.getApplicationById(id) : undefined;
      this.loading = false;
    });
  }

  get hasProjects(): boolean {
    return !!this.application && this.application.projects.length > 0;
  }
}
