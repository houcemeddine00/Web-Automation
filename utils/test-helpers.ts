/** Converts a displayed price such as "$1,200.50" to 1200.5. */
export function parsePrice(text: string): number {
  const value = Number(text.replace(/[$,]/g, ''));
  if (text.trim() === '' || Number.isNaN(value)) {
    throw new Error(`"${text}" is not a price.`);
  }
  return value;
}

export function sortNumbers(values: readonly number[], order: 'asc' | 'desc'): number[] {
  return values.toSorted((a, b) => (order === 'asc' ? a - b : b - a));
}

export function sortTexts(values: readonly string[], order: 'asc' | 'desc'): string[] {
  return values.toSorted((a, b) => (order === 'asc' ? a.localeCompare(b) : b.localeCompare(a)));
}
