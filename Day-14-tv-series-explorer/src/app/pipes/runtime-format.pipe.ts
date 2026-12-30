import { Pipe, PipeTransform } from '@angular/core';

/**
 * Converts a runtime in minutes into hours and minutes.
 * 45 -> "45 mins" | 90 -> "1 hr 30 mins" | 120 -> "2 hrs" | null -> "N/A"
 */
@Pipe({ name: 'runtimeFormat' })
export class RuntimeFormatPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value === null || value === undefined || Number.isNaN(value) || value <= 0) {
      return 'N/A';
    }

    const totalMinutes = Math.round(value);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const parts: string[] = [];

    if (hours > 0) {
      parts.push(`${hours} ${hours === 1 ? 'hr' : 'hrs'}`);
    }
    if (minutes > 0) {
      parts.push(`${minutes} ${minutes === 1 ? 'min' : 'mins'}`);
    }

    return parts.length > 0 ? parts.join(' ') : 'N/A';
  }
}
