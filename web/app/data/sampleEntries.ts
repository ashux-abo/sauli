import type { Entry, Payment } from "../types/entry.types"

export const sampleEntries: Entry[] = [
  { id: "1", person: { id: "p1", name: "Juan" }, note: "Lunch at the canteen", entry_type: "money", direction: "lent", amount_centavos: 15000, balance_centavos: 10000, due_date: "2027-01-04" },
  { id: "2", person: { id: "p2", name: "Maria" }, note: "Scientific calculator", entry_type: "item", direction: "borrowed" },
  { id: "3", person: { id: "p3", name: "Carlo" }, note: "Jeepney fare", entry_type: "money", direction: "borrowed", amount_centavos: 5000, balance_centavos: 5000, due_date: "2026-12-20" },
]

export const samplePayments: Payment[] = [
  { id: "pay1", person_name: "Juan", direction: "lent", amount_centavos: 5000, paid_at: "2026-12-28" },
]
