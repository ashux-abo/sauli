import type { Entry, EntryType, LoanDirection } from "../types/entry.types"

// POST /api/people/:id/entries accepts
export interface EntryInput{
  direction: LoanDirection,
  type: EntryType,
  amount_centavos: number | null,
  note: string,
  entry_date?: string | null,
  due_date?: string | null
}

// backend returns
export interface ApiEntry{
  id: string,
  person_id: string,
  direction: LoanDirection,
  type: EntryType,
  amount_centavos: number | null,
  note: string,
  entry_date: string | null,
  due_date: string | null
}

async function request<T>(url: string, options: RequestInit = {} ): Promise<T>{
  const res = await fetch(url, {
    ...options,
    headers: {"Content-Type":"application/json"},
    ...options.headers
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

export function createEntry(person_id: string, input: EntryInput) {
  return request<ApiEntry>(`/api/people/${person_id}/entries`, {
    method: "POST",
    body: JSON.stringify(input)
    })
}
