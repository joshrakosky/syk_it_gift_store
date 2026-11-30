// Shipping helpers for multi-country Stryker IT gift orders.

export const DEFAULT_SHIPPING_COUNTRY = 'USA'

/** Countries represented by the IT invite list (normalized). */
export const SHIPPING_COUNTRIES = [
  'USA',
  'India',
  'Hungary',
  'Poland',
  'Costa Rica',
  'Netherlands',
  'United Kingdom',
  'Belgium',
  'France',
  'Germany',
  'Spain',
  'Sweden',
] as const

export type ShippingCountry = (typeof SHIPPING_COUNTRIES)[number]

/** Postal-field label depends on destination (Eircode / UK postcode / ZIP / PIN). */
export function postalLabelForCountry(country: string): string {
  switch (country) {
    case 'Ireland':
      return 'Eircode'
    case 'United Kingdom':
      return 'Postcode'
    case 'USA':
      return 'ZIP'
    case 'India':
      return 'PIN code'
    default:
      return 'Postal code'
  }
}

/** State/province is required for USA; optional elsewhere. */
export function stateRequiredForCountry(country: string): boolean {
  return country === 'USA'
}

export function stateLabelForCountry(country: string): string {
  if (country === 'USA') return 'State'
  if (country === 'Canada') return 'Province'
  if (country === 'India') return 'State / UT (if applicable)'
  return 'State / Province (if applicable)'
}
