import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Show } from '../../models/show.model';
import { ShowService } from '../../services/show.service';
import { ShowCard } from '../show-card/show-card';

type LoadAction = 'load' | 'search';

@Component({
  selector: 'app-shows',
  imports: [ShowCard],
  templateUrl: './shows.html',
  styleUrl: './shows.css',
})
export class Shows implements OnInit {
  private readonly showService = inject(ShowService);

  /** Every show from `GET /shows?page=0`. */
  protected readonly allShows = signal<Show[]>([]);
  /** Results of the last successful search, or `null` when not in search mode. */
  protected readonly searchResults = signal<Show[] | null>(null);
  protected readonly loading = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly searchedTerm = signal('');

  /** Two-way friendly state for the search box. */
  protected readonly searchQuery = signal('');

  /** Filter state. */
  protected readonly selectedLanguage = signal('');
  protected readonly selectedGenre = signal('');
  protected readonly minRating = signal<number | null>(null);
  protected readonly selectedStatus = signal('');

  protected readonly ratingOptions = [
    { value: 9, label: '9.0 & above (Outstanding)' },
    { value: 8, label: '8.0 & above (Excellent)' },
    { value: 7, label: '7.0 & above' },
    { value: 6, label: '6.0 & above (Good)' },
  ];

  /** Remembers which request failed so the retry button re-runs the right call. */
  private lastAction: LoadAction = 'load';
  /** Incremented for every request so outdated responses can be ignored. */
  private requestSeq = 0;

  protected readonly isSearchMode = computed(() => this.searchedTerm().length > 0);

  /** Shows currently being displayed before filters: search results or the full catalogue. */
  protected readonly sourceShows = computed<Show[]>(() => this.searchResults() ?? this.allShows());

  /** Union of catalogue and search results – keeps filter options stable while searching. */
  private readonly filterSource = computed<Show[]>(() => {
    const byId = new Map<number, Show>();
    for (const show of this.allShows()) {
      byId.set(show.id, show);
    }
    for (const show of this.searchResults() ?? []) {
      if (!byId.has(show.id)) {
        byId.set(show.id, show);
      }
    }
    return Array.from(byId.values());
  });

  protected readonly languages = computed(() =>
    this.uniqueSorted(this.filterSource().map((show) => show.language)),
  );

  protected readonly genres = computed(() =>
    this.uniqueSorted(this.filterSource().flatMap((show) => show.genres ?? [])),
  );

  protected readonly statuses = computed(() => {
    const preferredOrder = ['Running', 'Ended', 'To Be Determined', 'In Development'];
    return this.uniqueSorted(this.filterSource().map((show) => show.status)).sort((a, b) => {
      const indexA = preferredOrder.indexOf(a);
      const indexB = preferredOrder.indexOf(b);
      return (indexA === -1 ? preferredOrder.length : indexA) - (indexB === -1 ? preferredOrder.length : indexB) || a.localeCompare(b);
    });
  });

  protected readonly activeFilterCount = computed(() => {
    let count = 0;
    if (this.selectedLanguage()) count++;
    if (this.selectedGenre()) count++;
    if (this.minRating() !== null) count++;
    if (this.selectedStatus()) count++;
    return count;
  });

  /** Search results (or all shows) narrowed down by language, genre, minimum rating and status. */
  protected readonly filteredShows = computed<Show[]>(() => {
    const language = this.selectedLanguage();
    const genre = this.selectedGenre();
    const minRating = this.minRating();
    const status = this.selectedStatus();

    return this.sourceShows().filter((show) => {
      if (language && (show.language ?? '') !== language) {
        return false;
      }
      if (genre && !(show.genres ?? []).includes(genre)) {
        return false;
      }
      if (minRating !== null) {
        const average = show.rating?.average ?? null;
        if (average === null || average < minRating) {
          return false;
        }
      }
      if (status && show.status !== status) {
        return false;
      }
      return true;
    });
  });

  protected readonly emptyMessage = computed(() => {
    if (this.isSearchMode()) {
      return this.activeFilterCount() > 0
        ? `No shows match "${this.searchedTerm()}" with the selected filters. Try different filters or clear the search.`
        : `We couldn't find any shows matching "${this.searchedTerm()}". Try a different title.`;
    }
    if (this.activeFilterCount() > 0) {
      return 'No shows match the selected filters. Try relaxing or resetting them.';
    }
    return 'There are no shows to display right now. Please try again in a moment.';
  });

  ngOnInit(): void {
    this.loadShows();
  }

  /** Fetches the first page of the TVmaze catalogue (250 shows). */
  protected loadShows(): void {
    this.lastAction = 'load';
    const requestId = ++this.requestSeq;
    this.loading.set(true);
    this.errorMessage.set('');

    this.showService.getAllShows().subscribe({
      next: (shows) => {
        // Cache the catalogue even if a newer request has started in the meantime.
        this.allShows.set(shows ?? []);
        if (requestId === this.requestSeq) {
          this.loading.set(false);
        }
      },
      error: (error: unknown) => {
        if (requestId !== this.requestSeq) {
          return;
        }
        this.loading.set(false);
        this.errorMessage.set(this.describeError(error, 'load the TV shows'));
      },
    });
  }

  /** Runs a title search via `GET /search/shows?q=`. Filters stay applied to the results. */
  protected search(): void {
    const term = this.searchQuery().trim();
    if (!term) {
      this.clearSearch();
      return;
    }

    this.lastAction = 'search';
    const requestId = ++this.requestSeq;
    this.loading.set(true);
    this.errorMessage.set('');

    this.showService.searchShows(term).subscribe({
      next: (shows) => {
        if (requestId !== this.requestSeq) {
          return;
        }
        this.searchResults.set(shows ?? []);
        this.searchedTerm.set(term);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        if (requestId !== this.requestSeq) {
          return;
        }
        this.loading.set(false);
        this.errorMessage.set(this.describeError(error, `search for "${term}"`));
      },
    });
  }

  /** Leaves search mode and shows the full catalogue again. */
  protected clearSearch(): void {
    this.requestSeq++;
    this.searchQuery.set('');
    this.searchedTerm.set('');
    this.searchResults.set(null);
    this.errorMessage.set('');
    this.loading.set(false);

    // If the catalogue was never loaded (e.g. the first request failed), fetch it now.
    if (this.allShows().length === 0) {
      this.loadShows();
    }
  }

  protected onSearchInput(value: string): void {
    this.searchQuery.set(value);
    if (value.trim() === '' && this.searchedTerm() !== '') {
      this.clearSearch();
    }
  }

  protected retryLastAction(): void {
    if (this.lastAction === 'search' && this.searchQuery().trim()) {
      this.search();
    } else {
      this.loadShows();
    }
  }

  protected onLanguageChange(value: string): void {
    this.selectedLanguage.set(value);
  }

  protected onGenreChange(value: string): void {
    this.selectedGenre.set(value);
  }

  protected onMinRatingChange(value: string): void {
    const rating = Number(value);
    this.minRating.set(value === '' || Number.isNaN(rating) ? null : rating);
  }

  protected onStatusChange(value: string): void {
    this.selectedStatus.set(value);
  }

  protected resetFilters(): void {
    this.selectedLanguage.set('');
    this.selectedGenre.set('');
    this.minRating.set(null);
    this.selectedStatus.set('');
  }

  protected resetAll(): void {
    this.resetFilters();
    this.clearSearch();
  }

  private uniqueSorted(values: (string | null | undefined)[]): string[] {
    const unique = new Set<string>();
    for (const value of values) {
      const trimmed = value?.trim();
      if (trimmed) {
        unique.add(trimmed);
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }

  private describeError(error: unknown, action: string): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return `Unable to ${action}: the TVmaze API could not be reached. Please check your internet connection and try again.`;
      }
      if (error.status === 429) {
        return `Unable to ${action}: too many requests were sent to TVmaze. Please wait a moment and try again.`;
      }
      return `Unable to ${action}: the TVmaze API responded with status ${error.status}. Please try again.`;
    }
    return `Unable to ${action}. Something went wrong – please try again.`;
  }
}
