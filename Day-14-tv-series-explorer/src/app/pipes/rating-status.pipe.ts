import { Pipe, PipeTransform } from '@angular/core';

/**
 * Converts a numeric rating into a human readable label.
 * Usage: {{ show.rating?.average | ratingStatus }}
 */
@Pipe({ name: 'ratingStatus' })
export class RatingStatusPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value === null || value === undefined || Number.isNaN(value)) {
      return 'Not Rated';
    }
    if (value >= 9) {
      return 'Outstanding';
    }
    if (value >= 8) {
      return 'Excellent';
    }
    if (value >= 6) {
      return 'Good';
    }
    return 'Average';
  }
}
