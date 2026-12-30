import { Directive, ElementRef, Input, OnChanges, Renderer2 } from '@angular/core';

/**
 * appTrendingMovie - accepts the movie rating and applies a highlighted
 * border to movies rated 8.5 or above.
 *
 * Usage: <div [appTrendingMovie]="movie.rating">...</div>
 */
@Directive({ selector: '[appTrendingMovie]' })
export class TrendingMovieDirective implements OnChanges {
  @Input('appTrendingMovie') rating: number = 0;

  constructor(
    private readonly el: ElementRef<HTMLElement>,
    private readonly renderer: Renderer2,
  ) {}

  ngOnChanges(): void {
    if (Number(this.rating) >= 8.5) {
      this.renderer.setStyle(this.el.nativeElement, 'border', '3px solid #f59e0b');
      this.renderer.setStyle(
        this.el.nativeElement,
        'boxShadow',
        '0 0 16px rgba(245, 158, 11, 0.45)',
      );
    } else {
      // Removing the inline styles lets the original Bootstrap card border apply again.
      this.renderer.removeStyle(this.el.nativeElement, 'border');
      this.renderer.removeStyle(this.el.nativeElement, 'box-shadow');
    }
  }
}
