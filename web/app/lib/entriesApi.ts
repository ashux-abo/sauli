import type { Entry, EntryType, LoanDirection, Person } from "../types/entry.types"

// POST /api/people/:id/entries accepts
export interface EntryInput {
  direction: LoanDirection
  type: EntryType
  amount_centavos: number | null
  note: string
  entry_date?: string | null
  due_date?: string | null
}

// backend returns
export interface ApiEntry {
  id: string
  person_id: string
  direction: LoanDirection
  type: EntryType
  amount_centavos: number | null
  note: string
  entry_date: string | null
  due_date: string | null
  returned_at: string | null
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  })
  if (!res.ok) {
    const message = await res.text().catch(() => "")
    throw new Error(message || `Request Failed. (${res.status})`)
  }
  return res.json() as Promise<T>
}

export function fetchEntries(personId: string) {
  return request<ApiEntry[]>(`/api/people/${personId}/entries`)
}

export function fetchAllEntries() {
  return request<ApiEntry[]>("/api/entries")
}

export function createEntry(personId: string, input: EntryInput) {
  return request<ApiEntry>(`/api/people/${personId}/entries`, {
    method: "POST",
    body: JSON.stringify(input),
  })
}

export function mapEntry(api: ApiEntry, person: Person): Entry {
  return {
    id: api.id,
    person,
    note: api.note,
    entry_type: api.type,
    direction: api.direction,
    amount_centavos: api.amount_centavos,
    balance_centavos: api.amount_centavos,
    due_date: api.due_date,
    settled_at: api.returned_at,
  }
}
