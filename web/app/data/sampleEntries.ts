import type { Entry } from "../types/entry.types"

export const sampleEntries: Entry[] = [{
    id: "1",
    person: { id: "p1", name: "Juan" },
    note: "Lunch at the canteen",
    entry_type: "money",
    direction: "lent",
    amount_centavos: 15000,
    due_date: "2027-01-15",
  },
  {
    id: "2",
    person: { id: "p2", name: "Maria" },
    note: "Scientific calculator",
    entry_type: "item",
    direction: "borrowed",
    amount_centavos: null,
    due_date: null,
  },]
