import { Pipe, PipeTransform } from '@angular/core';

/**
 * movieDuration pipe - converts a duration in minutes into hours and minutes.
 *
 * Usage:  {{ movie.duration | movieDuration }}
 * Examples:
 *   165 -> "2 hrs 45 mins"
 *   120 -> "2 hrs"
 *   45  -> "45 mins"
 */
@Pipe({ name: 'movieDuration' })
export class MovieDurationPipe implements PipeTransform {
  transform(totalMinutes: number): string {
    const minutesValue = Number(totalMinutes);

    if (totalMinutes === null || totalMinutes === undefined || isNaN(minutesValue) || minutesValue <= 0) {
      return '0 mins';
    }

    const hours = Math.floor(minutesValue / 60);
    const minutes = Math.round(minutesValue % 60);

    const parts: string[] = [];
    if (hours > 0) {
      parts.push(`${hours} ${hours === 1 ? 'hr' : 'hrs'}`);
    }
    if (minutes > 0) {
      parts.push(`${minutes} ${minutes === 1 ? 'min' : 'mins'}`);
    }

    return parts.length > 0 ? parts.join(' ') : '0 mins';
  }
}
