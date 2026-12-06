export function formatNumber(
  value: number,
  maximumFractionDigits = 2,
): string {
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits,
  }).format(value);
}

export function formatCurrency(
  value: number,
  maximumFractionDigits = 0,
): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits,
  }).format(value);
}
