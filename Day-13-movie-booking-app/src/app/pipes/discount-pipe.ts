import { Pipe, PipeTransform } from '@angular/core';

/**
 * discount pipe - calculates the final ticket price after discount.
 *
 * Usage:  {{ movie.ticketPrice | discount: movie.discountPercentage }}
 * Example: 300 with 20% discount -> "₹240.00"
 */
@Pipe({ name: 'discount' })
export class DiscountPipe implements PipeTransform {
  private readonly inrFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  transform(price: number, discountPercentage: number = 0): string {
    const ticketPrice = Number(price);
    if (price === null || price === undefined || isNaN(ticketPrice)) {
      return '';
    }

    const discount = Math.min(Math.max(Number(discountPercentage) || 0, 0), 100);
    const finalPrice = ticketPrice - (ticketPrice * discount) / 100;

    return this.inrFormatter.format(finalPrice);
  }
}
