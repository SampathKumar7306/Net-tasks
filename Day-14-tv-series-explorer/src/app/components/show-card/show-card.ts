import { DecimalPipe } from '@angular/common';
import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Show } from '../../models/show.model';
import { GenreFormatPipe } from '../../pipes/genre-format.pipe';
import { RatingStatusPipe } from '../../pipes/rating-status.pipe';
import { RuntimeFormatPipe } from '../../pipes/runtime-format.pipe';
import { ShowStatusPipe } from '../../pipes/show-status.pipe';

/**
 * Reusable presentation card for a single show.
 * The parent passes the show through the required `show` input.
 */
@Component({
  selector: 'app-show-card',
  imports: [RouterLink, DecimalPipe, GenreFormatPipe, RatingStatusPipe, RuntimeFormatPipe, ShowStatusPipe],
  templateUrl: './show-card.html',
  styleUrl: './show-card.css',
})
export class ShowCard implements OnChanges {
  @Input({ required: true }) show!: Show;

  /** Becomes true when the remote poster cannot be loaded, so the fallback is rendered. */
  protected imageFailed = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['show']) {
      this.imageFailed = false;
    }
  }

  /** Rating average or null – keeps the template free of deep optional chaining. */
  protected get ratingAverage(): number | null {
    return this.show.rating?.average ?? null;
  }

  /** Extra CSS class that colours the status badge. */
  protected get statusClass(): string {
    switch ((this.show.status ?? '').toLowerCase()) {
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
  }

  protected onImageError(): void {
    this.imageFailed = true;
  }
}
