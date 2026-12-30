import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Episode } from '../../models/show.model';
import { RuntimeFormatPipe } from '../../pipes/runtime-format.pipe';
import { ShortDescriptionPipe } from '../../pipes/short-description.pipe';
import { ShowService } from '../../services/show.service';

@Component({
  selector: 'app-episodes',
  imports: [RouterLink, DatePipe, RuntimeFormatPipe, ShortDescriptionPipe],
  templateUrl: './episodes.html',
  styleUrl: './episodes.css',
})
export class Episodes implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly showService = inject(ShowService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly episodes = signal<Episode[]>([]);
  protected readonly loading = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly notFound = signal(false);
  protected readonly showId = signal<number | null>(null);

  /** `null` means "All seasons". */
  protected readonly selectedSeason = signal<number | null>(null);

  /** Ids of episode images that failed to load, so a fallback can be shown instead. */
  protected readonly failedImages = signal<ReadonlySet<number>>(new Set<number>());

  private requestSeq = 0;

  /** Sorted list of distinct season numbers found in the episodes. */
  protected readonly seasons = computed<number[]>(() =>
    Array.from(new Set(this.episodes().map((episode) => episode.season))).sort((a, b) => a - b),
  );

  /** Number of episodes per season. */
  private readonly seasonCounts = computed<Map<number, number>>(() => {
    const counts = new Map<number, number>();
    for (const episode of this.episodes()) {
      counts.set(episode.season, (counts.get(episode.season) ?? 0) + 1);
    }
    return counts;
  });

  /** Episodes of the selected season, or every episode when no season is selected. */
  protected readonly filteredEpisodes = computed<Episode[]>(() => {
    const season = this.selectedSeason();
    if (season === null) {
      return this.episodes();
    }
    return this.episodes().filter((episode) => episode.season === season);
  });

  protected readonly selectedSeasonLabel = computed(() => {
    const season = this.selectedSeason();
    if (season === null) {
      return 'All seasons';
    }
    return season === 0 ? 'Specials' : `Season ${season}`;
  });

  /** Link back to the show details page (falls back to the catalogue for an invalid id). */
  protected readonly showDetailsLink = computed<(string | number)[]>(() => {
    const id = this.showId();
    return id === null ? ['/shows'] : ['/shows', id];
  });

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const rawId = params.get('id');
      const id = Number(rawId);

      if (!rawId || !Number.isInteger(id) || id <= 0) {
        this.requestSeq++;
        this.showId.set(null);
        this.episodes.set([]);
        this.loading.set(false);
        this.notFound.set(true);
        this.errorMessage.set(
          'The show ID in the address is not valid. Please go back to the catalogue and pick a show.',
        );
        return;
      }

      this.showId.set(id);
      this.loadEpisodes(id);
    });
  }

  /** Fetches every episode of the show from TVmaze. */
  protected loadEpisodes(id: number): void {
    const requestId = ++this.requestSeq;
    this.loading.set(true);
    this.errorMessage.set('');
    this.notFound.set(false);
    this.episodes.set([]);
    this.selectedSeason.set(null);
    this.failedImages.set(new Set<number>());

    this.showService.getEpisodesByShowId(id).subscribe({
      next: (episodes) => {
        if (requestId !== this.requestSeq) {
          return;
        }
        this.episodes.set(episodes ?? []);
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
            `We couldn't find a show with ID ${id}, so there are no episodes to display. It may have been removed from the TVmaze catalogue.`,
          );
          return;
        }

        if (error instanceof HttpErrorResponse && error.status === 0) {
          this.errorMessage.set(
            'Unable to load the episodes: the TVmaze API could not be reached. Please check your internet connection and try again.',
          );
          return;
        }

        this.errorMessage.set(
          'Unable to load the episodes right now. The TVmaze API may be busy – please try again in a moment.',
        );
      },
    });
  }

  protected retry(): void {
    const id = this.showId();
    if (id !== null) {
      this.loadEpisodes(id);
    }
  }

  protected onSeasonChange(value: string): void {
    if (value === 'all' || value === '') {
      this.selectedSeason.set(null);
      return;
    }
    const season = Number(value);
    this.selectedSeason.set(Number.isNaN(season) ? null : season);
  }

  protected seasonCount(season: number): number {
    return this.seasonCounts().get(season) ?? 0;
  }

  protected hasImageFailed(episodeId: number): boolean {
    return this.failedImages().has(episodeId);
  }

  protected onImageError(episodeId: number): void {
    this.failedImages.update((failed) => {
      const next = new Set(failed);
      next.add(episodeId);
      return next;
    });
  }

  /** Human friendly season/episode label, e.g. "S1 E2" or "Specials". */
  protected episodeCode(episode: Episode): string {
    if (episode.season === 0) {
      return episode.number !== null ? `Special ${episode.number}` : 'Special';
    }
    return `S${episode.season} · E${episode.number ?? '—'}`;
  }
}
