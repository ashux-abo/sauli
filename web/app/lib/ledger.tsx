import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { Entry, Payment, Person, Transaction } from "../types/entry.types"
import { samplePayments } from "../data/sampleEntries"
import { remaining } from "../utils/entry.utils"
import { createPerson, fetchPeople } from "~/lib/api"
import { createEntry, fetchAllEntries, mapEntry } from "~/lib/entriesApi"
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
  addEntry: (entry: Entry) => Promise<void>
  markReturned: (entryId: string) => void
  updateProfile: (name: string) => void
}

const LedgerContext = createContext<LedgerValue | null>(null)

export function LedgerProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<Entry[]>([])
  const [friends, setFriends] = useState<Person[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions)
  const [profile, setProfile] = useState<Profile>({ name: "Kristine" })

  useEffect(() => {
    async function load() {
      try {
        const [people, apiEntries] = await Promise.all([fetchPeople(), fetchAllEntries()])
        setFriends(people)

        const peopleById = new Map(people.map((p) => [p.id, p]))
        setEntries(
          apiEntries.flatMap((a) => {
            const person = peopleById.get(a.person_id)
            return person ? [mapEntry(a, person)] : []
          }),
        )
      } catch (err) {
        console.error(err)
      }
    }

    load()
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
    setEntries((list) => [mapEntry(created, entry.person), ...list])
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
