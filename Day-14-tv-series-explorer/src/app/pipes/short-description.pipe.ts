import { Pipe, PipeTransform } from '@angular/core';

/**
 * Cleans an HTML summary from TVmaze and shortens it to a maximum length.
 * Usage: {{ episode.summary | shortDescription: 220 }}
 * Null / empty summaries become "No description available.".
 */
@Pipe({ name: 'shortDescription' })
export class ShortDescriptionPipe implements PipeTransform {
  transform(value: string | null | undefined, maxLength = 150): string {
    const text = this.toPlainText(value);

    if (!text) {
      return 'No description available.';
    }

    if (maxLength <= 0 || text.length <= maxLength) {
      return text;
    }

    let shortened = text.slice(0, maxLength);

    // Prefer cutting at a word boundary so words are not split in half.
    const lastSpace = shortened.lastIndexOf(' ');
    if (lastSpace > maxLength * 0.6) {
      shortened = shortened.slice(0, lastSpace);
    }

    return `${shortened.replace(/[\s,.;:!?-]+$/, '')}...`;
  }

  /** Removes HTML tags and decodes entities, e.g. `<p>It&#39;s <b>great</b></p>` -> "It's great". */
  private toPlainText(value: string | null | undefined): string {
    if (!value) {
      return '';
    }

    // Keep words separated when block-level tags are removed.
    const withoutBlockTags = value.replace(/<\s*\/?\s*(p|br|div|li|ul|ol|h[1-6])\b[^>]*>/gi, ' ');
    const withoutTags = withoutBlockTags.replace(/<[^>]*>/g, '');

    let decoded = withoutTags;
    if (typeof DOMParser !== 'undefined') {
      const parsed = new DOMParser().parseFromString(withoutTags, 'text/html');
      decoded = parsed.documentElement.textContent ?? withoutTags;
    }

    return decoded.replace(/\s+/g, ' ').trim();
  }
}
