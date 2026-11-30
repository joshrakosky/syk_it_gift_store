// Shopper product budget — shipping and duty are NOT charged against this.

export const BUDGET = 200

export function remainingBudget(spent: number): number {
  return Math.max(0, Math.round((BUDGET - spent) * 100) / 100)
}

export function canAfford(spent: number, additional: number): boolean {
  return spent + additional <= BUDGET + 0.001
}
