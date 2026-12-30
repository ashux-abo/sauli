import type { Entry } from "../types/entry.types"

export function formatPeso(centavos: number) {
  return "₱" + (centavos / 100).toLocaleString("en-PH", { minimumFractionDigits: 2 })
}

export function remaining(entry: Entry) {
  return entry.balance_centavos ?? entry.amount_centavos ?? 0
}

// "en-CA" formats a date as YYYY-MM-DD, so dates compare correctly as text
export function dueStatus(dueDate?: string | null): "overdue" | "soon" | null {
  if (!dueDate) return null
  const today = new Date()
  const nextWeek = new Date()
  nextWeek.setDate(today.getDate() + 7)
  if (dueDate < today.toLocaleDateString("en-CA")) return "overdue"
  if (dueDate <= nextWeek.toLocaleDateString("en-CA")) return "soon"
  return null
}
