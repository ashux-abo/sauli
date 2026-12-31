import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import type { Entry, Payment, Person, Transaction } from "../types/entry.types"
import { archivePerson, createPerson, fetchPeople } from "~/lib/api"
import { createEntry, fetchAllEntries, mapEntry, returnEntry } from "~/lib/entriesApi"
import { fetchAllPayments, mapPayment } from "~/lib/paymentsApi"
import type { EntryInput } from "./entriesApi"

interface Profile {
  name: string
}

interface LedgerValue {
  entries: Entry[]
  friends: Person[]
  payments: Payment[]
  transactions: Transaction[]
  profile: Profile
  addFriend: (name: string) => Promise<Person>
  removeFriend: (personId: string) => Promise<void>
  addEntry: (entry: Entry) => Promise<void>
  markReturned: (entryId: string) => Promise<void>
  updateProfile: (name: string) => void
}

const LedgerContext = createContext<LedgerValue | null>(null)

export function LedgerProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<Entry[]>([])
  const [friends, setFriends] = useState<Person[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const [profile, setProfile] = useState<Profile>({ name: "Kristine" })

  useEffect(() => {
    async function load() {
      const [peopleRes, entriesRes, paymentsRes] = await Promise.allSettled([
        fetchPeople(),
        fetchAllEntries(),
        fetchAllPayments(),
      ])

      if (peopleRes.status === "rejected") console.error(peopleRes.reason)
      if (entriesRes.status === "rejected") console.error(entriesRes.reason)
      if (paymentsRes.status === "rejected") console.error(paymentsRes.reason)

      const people = peopleRes.status === "fulfilled" ? peopleRes.value : []
      if (peopleRes.status === "fulfilled") setFriends(people)

      if (entriesRes.status === "fulfilled") {
        const peopleById = new Map(people.map((p) => [p.id, p]))
        setEntries(
          entriesRes.value.flatMap((a) => {
            const person = peopleById.get(a.person_id)
            return person ? [mapEntry(a, person)] : []
          }),
        )
      }

      if (paymentsRes.status === "fulfilled") {
        setPayments(paymentsRes.value.map(mapPayment))
      }
    }

    load()
  }, [])

  async function addFriend(name: string) {
    const person = await createPerson(name) // server generates the real UUID
    setFriends((list) => [...list, person])
    return person
  }

  async function removeFriend(personId: string) {
    await archivePerson(personId) // soft delete: sets archived_at in the database
    setFriends((list) => list.filter((f) => f.id !== personId))
    setEntries((list) => list.filter((e) => e.person.id !== personId))
    setPayments((list) => list.filter((p) => p.person_id !== personId))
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

  async function markReturned(entryId: string) {
    const entry = entries.find((e) => e.id === entryId)
    if (!entry || entry.settled_at) return

    const updated = await returnEntry(entry.person.id, entry.id)
    setEntries((list) => list.map((e) => (e.id === entryId ? mapEntry(updated, e.person) : e)))
  }

  const transactions = useMemo<Transaction[]>(() => {
    const returns: Transaction[] = entries
      .filter((e) => e.settled_at != null)
      .map((e) => ({
        id: `return-${e.id}`,
        kind: "return",
        person_name: e.person.name,
        direction: e.direction,
        note: e.note,
        amount_centavos: e.amount_centavos ?? null,
        date: (e.settled_at as string).slice(0, 10),
      }))

    const paymentTx: Transaction[] = payments.map((p) => ({
      id: `payment-${p.id}`,
      kind: "payment",
      person_name: p.person_name,
      direction: p.direction,
      amount_centavos: p.amount_centavos,
      date: p.paid_at,
    }))

    return [...returns, ...paymentTx].sort((a, b) => b.date.localeCompare(a.date))
  }, [entries, payments])

  function updateProfile(name: string) {
    setProfile({ name })
  }

  return (
    <LedgerContext.Provider
      value={{
        entries,
        friends,
        payments,
        transactions,
        profile,
        addFriend,
        removeFriend,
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
