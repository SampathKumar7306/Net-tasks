/**
 * Formats a Date as a local `YYYY-MM-DD` string, matching the value format
 * used by `<input type="date">` (avoids UTC off-by-one-day issues).
 */
export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}
