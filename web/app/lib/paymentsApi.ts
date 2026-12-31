import type { LoanDirection, Payment } from "../types/entry.types"
import { request } from "./api"

export interface ApiPayment {
  id: string
  entry_id: string
  person_id: string
  person_name: string
  direction: LoanDirection
  amount_centavos: number
  note: string | null
  created_at: string
}

export function fetchAllPayments() {
  return request<ApiPayment[]>("/api/payments")
}

export function mapPayment(api: ApiPayment): Payment {
  return {
    id: api.id,
    person_id: api.person_id,
    person_name: api.person_name,
    direction: api.direction,
    amount_centavos: api.amount_centavos,
    paid_at: api.created_at.slice(0, 10),
  }
}
