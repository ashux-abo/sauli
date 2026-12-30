export type LoanDirection = "borrowed" | "lent"
export type EntryType = "money" | "item"

export interface Person {
  id: string
  name: string
  share_token?: string
}

export interface Entry {
  id: string
  person: Person
  note: string
  entry_type: EntryType
  direction: LoanDirection
  amount_centavos?: number | null
  balance_centavos?: number | null // what is still unpaid
  due_date?: string | null // YYYY-MM-DD
}

export interface Payment {
  id: string
  person_name: string
  direction: LoanDirection
  amount_centavos: number
  paid_at: string // YYYY-MM-DD
}
