import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Movie } from '../../models/movie.model';
import { MovieHighlightDirective } from '../../directives/movie-highlight.directive';
import { TrendingMovieDirective } from '../../directives/trending-movie.directive';
import { DiscountPipe } from '../../pipes/discount-pipe';
import { MovieDurationPipe } from '../../pipes/movie-duration-pipe';

/**
 * Reusable Bootstrap movie card.
 * Receives a Movie via @Input and emits `book` when the user clicks "Book Now".
 */
@Component({
  selector: 'app-movie-card',
  imports: [
    CommonModule,
    MovieHighlightDirective,
    TrendingMovieDirective,
    DiscountPipe,
    MovieDurationPipe,
  ],
  templateUrl: './movie-card.html',
  styleUrl: './movie-card.css',
})
export class MovieCard {
  @Input({ required: true }) movie!: Movie;
  @Output() book = new EventEmitter<Movie>();

  /** Toggles the `movie | json` debug panel. */
  showJson = false;
  /** Set to true when the remote poster fails to load (styled fallback is shown instead). */
  imageError = false;

  get isTrending(): boolean {
    return this.movie.rating >= 8.5;
  }

  /** ngClass mapping for the status badge. */
  get statusClass(): string {
    switch (this.movie.status) {
      case 'Now Showing':
        return 'bg-success';
      case 'Coming Soon':
        return 'bg-warning text-dark';
      case 'Housefull':
        return 'bg-danger';
      default:
        return 'bg-secondary';
    }
  }

  /** ngStyle colour for the rating: green >= 8, orange 5 - <8, red < 5. */
  get ratingColor(): string {
    const rating = this.movie.rating;
    if (rating >= 8) {
      return '#198754';
    }
    if (rating >= 5) {
      return '#fd7e14';
    }
    return '#dc3545';
  }

  /** ngStyle colour for the ticket price, based on the discount percentage. */
  get priceColor(): string {
    const discount = this.movie.discountPercentage;
    if (discount >= 20) {
      return '#198754'; // great offer
    }
    if (discount > 0) {
      return '#0d6efd'; // small offer
    }
    return '#dc3545'; // full price, no discount
  }

  /** Percentage of seats still available (used by the progress bar). */
  get seatPercentage(): number {
    if (!this.movie.totalSeats) {
      return 0;
    }
    return Math.min(100, Math.round((this.movie.availableSeats / this.movie.totalSeats) * 100));
  }

  get seatBarClass(): string {
    const percentage = this.seatPercentage;
    if (percentage > 50) {
      return 'bg-success';
    }
    if (percentage > 20) {
      return 'bg-warning';
    }
    return 'bg-danger';
  }

  onBookNow(): void {
    this.book.emit(this.movie);
  }

  toggleJson(): void {
    this.showJson = !this.showJson;
  }

  onImageError(): void {
    this.imageError = true;
  }
}
