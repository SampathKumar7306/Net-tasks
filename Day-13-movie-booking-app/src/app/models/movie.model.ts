export type MovieStatus = 'Now Showing' | 'Coming Soon' | 'Housefull';

export interface Movie {
  id: number;
  name: string;
  /** Remote poster image URL (the card shows a styled fallback if it fails to load). */
  poster: string;
  language: string;
  genre: string;
  description: string;
  /** ISO date-time string, e.g. 2014-11-07T12:00:00 */
  releaseDate: string;
  /** Duration in minutes. */
  duration: number;
  /** Ticket price in INR. */
  ticketPrice: number;
  /** Discount percentage (0 - 100). */
  discountPercentage: number;
  /** Rating out of 10. */
  rating: number;
  availableSeats: number;
  /** Total seats in the screen - used for the seat availability progress bar. */
  totalSeats: number;
  status: MovieStatus;
  showTimings: string[];
}
