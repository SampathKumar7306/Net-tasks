import { Directive, ElementRef, HostListener, Input, OnInit, Renderer2 } from '@angular/core';

/**
 * appMovieHighlight - changes the movie card background colour while the
 * mouse hovers over it and restores the original background on mouse leave.
 *
 * Usage:
 *   <div appMovieHighlight>...</div>                 (default highlight)
 *   <div [appMovieHighlight]="'#fff3cd'">...</div>   (custom highlight colour)
 */
@Directive({ selector: '[appMovieHighlight]' })
export class MovieHighlightDirective implements OnInit {
  private static readonly DEFAULT_COLOR = '#fff3cd';

  @Input('appMovieHighlight') highlightColor: string = MovieHighlightDirective.DEFAULT_COLOR;

  private originalBackground = '';

  constructor(
    private readonly el: ElementRef<HTMLElement>,
    private readonly renderer: Renderer2,
  ) {}

  ngOnInit(): void {
    // Remember the background the card had before any highlight was applied.
    this.originalBackground =
      this.el.nativeElement.style.backgroundColor ||
      window.getComputedStyle(this.el.nativeElement).backgroundColor;
  }

  @HostListener('mouseenter')
  onMouseEnter(): void {
    this.renderer.setStyle(this.el.nativeElement, 'transition', 'background-color 0.25s ease');
    this.renderer.setStyle(
      this.el.nativeElement,
      'backgroundColor',
      this.highlightColor || MovieHighlightDirective.DEFAULT_COLOR,
    );
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.renderer.setStyle(
      this.el.nativeElement,
      'backgroundColor',
      this.originalBackground || 'transparent',
    );
  }
}
