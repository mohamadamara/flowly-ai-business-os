// Shared, presentation-only formatting helpers. Extracted from several
// dashboard pages that each declared byte-identical copies — behaviour is
// unchanged, this is purely de-duplication.

/** Format a number as whole-dollar USD, e.g. 1234 → "$1,234". */
export function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
}

/** First letters of each word, uppercased, capped at 2 chars, e.g. "Ali Amara" → "AA". */
export function initials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
}
