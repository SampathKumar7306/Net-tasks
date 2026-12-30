import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Show } from '../../models/show.model';
import { GenreFormatPipe } from '../../pipes/genre-format.pipe';
import { RatingStatusPipe } from '../../pipes/rating-status.pipe';
import { RuntimeFormatPipe } from '../../pipes/runtime-format.pipe';
import { ShortDescriptionPipe } from '../../pipes/short-description.pipe';
import { ShowStatusPipe } from '../../pipes/show-status.pipe';
import { ShowService } from '../../services/show.service';

@Component({
  selector: 'app-show-details',
  imports: [
    RouterLink,
    DatePipe,
    DecimalPipe,
    GenreFormatPipe,
    RatingStatusPipe,
    RuntimeFormatPipe,
    ShortDescriptionPipe,
    ShowStatusPipe,
  ],
  templateUrl: './show-details.html',
  styleUrl: './show-details.css',
})
export class ShowDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly showService = inject(ShowService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly show = signal<Show | null>(null);
  protected readonly loading = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly notFound = signal(false);
  protected readonly showId = signal<number | null>(null);
  protected readonly imageFailed = signal(false);

  private requestSeq = 0;

  /** Numeric rating or null, used with the `number` pipe only when a value exists. */
  protected readonly ratingAverage = computed<number | null>(() => this.show()?.rating?.average ?? null);

  protected readonly statusClass = computed(() => {
    switch ((this.show()?.status ?? '').toLowerCase()) {
      case 'running':
        return 'status-running';
      case 'ended':
        return 'status-ended';
      case 'to be determined':
        return 'status-tbd';
      case 'in development':
        return 'status-development';
      default:
        return 'status-default';
    }
  });

  ngOnInit(): void {
    // Reacts to /shows/1 -> /shows/2 changes as well as the first load.
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const rawId = params.get('id');
      const id = Number(rawId);

      this.imageFailed.set(false);

      if (!rawId || !Number.isInteger(id) || id <= 0) {
        this.requestSeq++;
        this.showId.set(null);
        this.show.set(null);
        this.loading.set(false);
        this.notFound.set(true);
        this.errorMessage.set(
          'The show ID in the address is not valid. Please go back to the catalogue and pick a show.',
        );
        return;
      }

      this.showId.set(id);
      this.loadShow(id);
    });
  }

  /** Fetches the details of one show from TVmaze. */
  protected loadShow(id: number): void {
    const requestId = ++this.requestSeq;
    this.loading.set(true);
    this.errorMessage.set('');
    this.notFound.set(false);
    this.show.set(null);

    this.showService.getShowById(id).subscribe({
      next: (show) => {
        if (requestId !== this.requestSeq) {
          return;
        }
        this.show.set(show);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        if (requestId !== this.requestSeq) {
          return;
        }
        this.loading.set(false);

        if (error instanceof HttpErrorResponse && error.status === 404) {
          this.notFound.set(true);
          this.errorMessage.set(
            `We couldn't find a show with ID ${id}. It may have been removed from the TVmaze catalogue.`,
          );
          return;
        }

        if (error instanceof HttpErrorResponse && error.status === 0) {
          this.errorMessage.set(
            'Unable to load the show details: the TVmaze API could not be reached. Please check your internet connection and try again.',
          );
          return;
        }

        this.errorMessage.set(
          'Unable to load the show details right now. The TVmaze API may be busy – please try again in a moment.',
        );
      },
    });
  }

  protected retry(): void {
    const id = this.showId();
    if (id !== null) {
      this.loadShow(id);
    }
  }

  protected onImageError(): void {
    this.imageFailed.set(true);
  }
}
