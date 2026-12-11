const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  if (!Number.isFinite(dueDate.getTime()) || !Number.isFinite(returnDate.getTime())) {
    throw new RangeError("Due and return dates must be valid dates.");
  }
  if (!Number.isFinite(ratePerDay) || ratePerDay < 0) {
    throw new RangeError("The daily fine rate must be a non-negative number.");
  }

  const millisecondsLate = returnDate.getTime() - dueDate.getTime();
  if (millisecondsLate <= 0) {
    return 0;
  }

  const lateDays = Math.ceil(millisecondsLate / MILLISECONDS_PER_DAY);
  return Number((lateDays * ratePerDay).toFixed(2));
}
