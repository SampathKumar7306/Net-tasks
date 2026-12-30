import { Pipe, PipeTransform } from '@angular/core';

/** Maps TVmaze show statuses to user friendly labels. */
const STATUS_LABELS: Record<string, string> = {
  running: 'Currently Airing',
  ended: 'Series Completed',
  'to be determined': 'Status Pending',
  'in development': 'Under Development',
};

/**
 * Converts a TVmaze show status into a friendlier label.
 * Running -> Currently Airing, Ended -> Series Completed, etc.
 * Any unknown status is returned unchanged (or "Unknown" when empty).
 */
@Pipe({ name: 'showStatus' })
export class ShowStatusPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value || !value.trim()) {
      return 'Unknown';
    }

    const original = value.trim();
    return STATUS_LABELS[original.toLowerCase()] ?? original;
  }
}
