// Shopper product budget — shipping and duty are NOT charged against this.

export const BUDGET = 200

/** Raluca: one $400 order; export splits 50/50 across Flex + Tenders for budgeting. */
export const SPLIT_REPORT_EMAIL = 'raluca.vicleanu@stryker.com'

const ELEVATED_BUDGET_BY_EMAIL: Record<string, number> = {
  [SPLIT_REPORT_EMAIL]: 400,
}

export function normalizeBudgetEmail(email?: string | null): string {
  return String(email || '')
    .toLowerCase()
    .trim()
}

export function budgetForEmail(email?: string | null): number {
  const key = normalizeBudgetEmail(email)
  if (!key) return BUDGET
  return ELEVATED_BUDGET_BY_EMAIL[key] ?? BUDGET
}

/** Dual-project invitee whose single order is mirrored onto both export sheets (half dollars each). */
export function isSplitReportEmail(email?: string | null): boolean {
  return normalizeBudgetEmail(email) === SPLIT_REPORT_EMAIL
}

export function remainingBudget(spent: number, budget = BUDGET): number {
  return Math.max(0, Math.round((budget - spent) * 100) / 100)
}

export function canAfford(spent: number, additional: number, budget = BUDGET): boolean {
  return spent + additional <= budget + 0.001
}
