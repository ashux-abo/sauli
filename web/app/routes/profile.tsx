import { useState } from "react"
import type { Route } from "./+types/profile"
import { PersonAvatar } from "~/components/dashboard/PersonAvatar"
import { ProfileSavedDialog } from "~/components/profile/ProfileSavedDialog"
import { TransactionLog } from "~/components/profile/TransactionLog"
import { useLedger } from "~/lib/ledger"

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Profile · Sauli" },
    { name: "description", content: "Edit how you show up in Sauli." },
  ]
}

const inputBase =
  "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2"

export default function Profile() {
  const { profile, updateProfile, transactions } = useLedger()
  const [name, setName] = useState(profile.name)
  const [error, setError] = useState<string | null>(null)
  const [savedOpen, setSavedOpen] = useState(false)

  const displayName = name.trim() || profile.name

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError("Enter a name so it shows up on your records.")
      return
    }
    setError(null)
    setName(trimmed)
    updateProfile(trimmed)
    setSavedOpen(true)
  }

  return (
    <div className="space-y-8 p-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Profile</h1>
        <p className="mt-0.5 text-sm text-slate-500">How you show up in Sauli.</p>
      </div>

      <section
        aria-labelledby="profile-details-heading"
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white sm:max-w-xl"
      >
        <h2 id="profile-details-heading" className="sr-only">
          Profile details
        </h2>
        <div className="flex items-center gap-4 px-5 py-5 sm:px-6">
          <PersonAvatar name={displayName} size="xl" />
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-slate-900">{displayName}</p>
            <p className="mt-0.5 text-sm text-slate-500">Your avatar is based on your name.</p>
          </div>
        </div>

        <form onSubmit={submit} noValidate className="space-y-4 border-t border-slate-200 px-5 py-5 sm:px-6">
          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-slate-700">
              Display name
            </label>
            <input
              id="profile-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setError(null)
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "profile-name-error" : "profile-name-hint"}
              autoComplete="name"
              placeholder="Your name"
              className={`${inputBase} mt-1.5 ${
                error
                  ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                  : "border-slate-300 focus:border-rose-400 focus:ring-rose-100"
              }`}
            />
            {error ? (
              <p id="profile-name-error" className="mt-1.5 text-xs text-red-600">
                {error}
              </p>
            ) : (
              <p id="profile-name-hint" className="mt-1.5 text-xs text-slate-500">
                This name appears on your dashboard greeting.
              </p>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-full bg-rose-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 focus-visible:ring-offset-2"
            >
              Save changes
            </button>
          </div>
        </form>
      </section>

      <TransactionLog transactions={transactions} />

      {savedOpen && <ProfileSavedDialog name={profile.name} onClose={() => setSavedOpen(false)} />}
    </div>
  )
}
