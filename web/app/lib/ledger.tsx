import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { Entry, Payment, Person, Transaction } from "../types/entry.types"
import { sampleEntries, samplePayments } from "../data/sampleEntries"
import { remaining } from "../utils/entry.utils"
import { createPerson, fetchPeople } from "~/lib/api"
import {createEntry, fetchEntries} from "~/lib/entriesApi"
import type { EntryInput } from "./entriesApi"

interface Profile {
  name: string
}

const initialTransactions: Transaction[] = samplePayments.map((p) => ({
  id: p.id,
  kind: "payment",
  person_name: p.person_name,
  direction: p.direction,
  amount_centavos: p.amount_centavos,
  date: p.paid_at,
}))

interface LedgerValue {
  entries: Entry[]
  friends: Person[]
  payments: Payment[]
  transactions: Transaction[]
  profile: Profile
  addFriend: (name: string) => Promise<Person>
  addEntry: (entry: Entry) => Promise<void>,
  markReturned: (entryId: string) => void
  updateProfile: (name: string) => void
}

const LedgerContext = createContext<LedgerValue | null>(null)

export function LedgerProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<Entry[]>(sampleEntries)
  const [friends, setFriends] = useState<Person[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions)
  const [profile, setProfile] = useState<Profile>({ name: "Kristine" })

  useEffect(() => {
    fetchPeople()
      .then(setFriends)
      .catch((err) => console.error(err))
  }, [])


  async function addFriend(name: string) {
    const person = await createPerson(name) // server generates the real UUID
    setFriends((list) => [...list, person])
    return person
  }

  async function addEntry(entry: Entry) {

    const payload: EntryInput = {
      direction: entry.direction,
      type: entry.entry_type,
      amount_centavos: entry.amount_centavos ?? null,
      note: entry.note,
      due_date: entry.due_date ?? null,
    }
    const created = await createEntry(entry.person.id, payload)

    const saved: Entry = {
      id: created.id,
      person: entry.person,
      note: created.note,
      entry_type: created.type,
      direction: created.direction,
      amount_centavos: created.amount_centavos,
      balance_centavos: created.amount_centavos,
      due_date: created.due_date,
      settled_at: entry.returned_at,
    }
    setEntries((list) => [saved, ...list])

  }

  function markReturned(entryId: string) {
    const entry = entries.find((e) => e.id === entryId)
    if (!entry || entry.settled_at) return

    const today = new Date().toLocaleDateString("en-CA")
    setEntries((list) =>
      list.map((e) =>
        e.id === entryId
          ? {
              ...e,
              balance_centavos: e.amount_centavos != null ? 0 : e.balance_centavos,
              settled_at: today,
            }
          : e,
      ),
    )
    setTransactions((list) => [
      {
        id: crypto.randomUUID(),
        kind: "return",
        person_name: entry.person.name,
        direction: entry.direction,
        note: entry.note,
        amount_centavos: entry.amount_centavos != null ? remaining(entry) : null,
        date: today,
      },
      ...list,
    ])
  }

  function updateProfile(name: string) {
    setProfile({ name })
  }

  return (
    <LedgerContext.Provider
      value={{
        entries,
        friends,
        payments: samplePayments,
        transactions,
        profile,
        addFriend,
        addEntry,
        markReturned,
        updateProfile,
      }}
    >
      {children}
    </LedgerContext.Provider>
  )
}

export function useLedger() {
  const value = useContext(LedgerContext)
  if (!value) throw new Error("useLedger must be used inside LedgerProvider")
  return value
}
