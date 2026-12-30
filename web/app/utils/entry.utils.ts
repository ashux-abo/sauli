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

export interface DueMeta {
  month: string
  day: number
  relative: string
  overdue: boolean
}

// Friendly date details for a YYYY-MM-DD due date, e.g. { month: "Jan", day: 4, relative: "Due in 5 days", overdue: false }
export function dueMeta(dueDate?: string | null): DueMeta | null {
  if (!dueDate) return null
  const [year, month, day] = dueDate.split("-").map(Number)
  const due = new Date(year, month - 1, day)
  if (Number.isNaN(due.getTime())) return null

  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const diffDays = Math.round((due.getTime() - today.getTime()) / 86_400_000)

  let relative: string
  if (diffDays === 0) relative = "Due today"
  else if (diffDays === 1) relative = "Due tomorrow"
  else if (diffDays > 1) relative = `Due in ${diffDays} days`
  else if (diffDays === -1) relative = "1 day overdue"
  else relative = `${Math.abs(diffDays)} days overdue`

  return {
    month: due.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
    day: due.getDate(),
    relative,
    overdue: diffDays < 0,
  }
}
