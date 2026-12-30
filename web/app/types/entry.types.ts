export type LoanDirection = "borrowed" | "lent"
export type EntryType = "money" | "item"

export interface Person{
  id: string,
  name: string,
  share_token?: string
}

export interface Entry{
  id: string,
  person: Person,
  note: string,
  entry_type: EntryType,
  amount_centavos?: number | null,
  direction: LoanDirection,
  due_date?: string | null
}
