import { Pipe, PipeTransform } from '@angular/core';

/**
 * Joins a list of genres into a single readable string.
 * ["Action", "Drama", "Comedy"] -> "Action | Drama | Comedy"
 * An empty or missing list becomes "Not Available".
 */
@Pipe({ name: 'genreFormat' })
export class GenreFormatPipe implements PipeTransform {
  transform(value: string[] | null | undefined): string {
    if (!value || value.length === 0) {
      return 'Not Available';
    }

    const genres = value.map((genre) => genre?.trim()).filter((genre): genre is string => !!genre);
    return genres.length > 0 ? genres.join(' | ') : 'Not Available';
  }
}
