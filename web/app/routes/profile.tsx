import { useState } from "react"
import type { Route } from "./+types/profile"
import { PersonAvatar } from "~/components/dashboard/PersonAvatar"
import { AccountUpdateDialog, type AccountChanges } from "~/components/profile/AccountUpdateDialog"
import { ProfileSavedDialog, type ProfileSavedChanges } from "~/components/profile/ProfileSavedDialog"
import { RevealEmailDialog } from "~/components/profile/RevealEmailDialog"
import { TransactionLog } from "~/components/profile/TransactionLog"
import { useAuth } from "~/lib/auth"
import type { UpdateAccountInput } from "~/lib/authApi"
import { useLedger } from "~/lib/ledger"
import { maskEmail, MASKED_PASSWORD } from "~/lib/mask"

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Profile · Sauli" },
    { name: "description", content: "Edit how you show up in Sauli." },
  ]
}

interface FieldErrors {
  username?: string
  email?: string
  password?: string
  confirmPassword?: string
  form?: string
}

interface PendingUpdate {
  payload: UpdateAccountInput
  changes: AccountChanges
}

interface SavedState {
  name: string
  changes: ProfileSavedChanges
}

const inputBase =
  "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2"
const inputOk = "border-slate-300 focus:border-rose-400 focus:ring-rose-100"
const inputError = "border-red-300 focus:border-red-400 focus:ring-red-100"
const actionButton =
  "rounded-full px-2.5 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"

export default function Profile() {
  const { user, updateAccount } = useAuth()
  const { transactions } = useLedger()

  const [username, setUsername] = useState(user?.username ?? "")
  const [editingEmail, setEditingEmail] = useState(false)
  const [newEmail, setNewEmail] = useState("")
  const [editingPassword, setEditingPassword] = useState(false)
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [revealedEmail, setRevealedEmail] = useState(false)
  const [revealOpen, setRevealOpen] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [pending, setPending] = useState<PendingUpdate | null>(null)
  const [saved, setSaved] = useState<SavedState | null>(null)

  if (!user) return null
  const account = user

  const displayName = username.trim() || account.username

  function toggleEmailEdit() {
    setEditingEmail((open) => !open)
    setNewEmail("")
    setErrors((prev) => ({ ...prev, email: undefined, form: undefined }))
  }

  function togglePasswordEdit() {
    setEditingPassword((open) => !open)
    setNewPassword("")
    setConfirmPassword("")
    setErrors((prev) => ({
      ...prev,
      password: undefined,
      confirmPassword: undefined,
      form: undefined,
    }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const nextErrors: FieldErrors = {}
    const trimmedUsername = username.trim()

    if (!trimmedUsername) {
      nextErrors.username = "Enter a username."
    } else if (trimmedUsername.length > 50) {
      nextErrors.username = "Use 50 characters or fewer."
    }

    let emailToUpdate: string | undefined
    if (editingEmail) {
      const normalizedEmail = newEmail.trim().toLowerCase()
      if (!normalizedEmail) {
        nextErrors.email = "Enter a new email address."
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        nextErrors.email = "Enter a valid email address."
      } else if (normalizedEmail === account.email.toLowerCase()) {
        nextErrors.email = "Enter a different email address."
      } else {
        emailToUpdate = normalizedEmail
      }
    }

    let passwordToUpdate: string | undefined
    if (editingPassword) {
      if (!newPassword) {
        nextErrors.password = "Enter a new password."
      } else if (newPassword.length < 8) {
        nextErrors.password = "Use at least 8 characters."
      } else if (!confirmPassword) {
        nextErrors.confirmPassword = "Re-enter your new password."
      } else if (confirmPassword !== newPassword) {
        nextErrors.confirmPassword = "Passwords don't match."
      } else {
        passwordToUpdate = newPassword
      }
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const usernameChanged = trimmedUsername !== account.username
    if (!usernameChanged && !emailToUpdate && !passwordToUpdate) {
      setErrors({ form: "You haven't changed anything yet." })
      return
    }

    const payload: UpdateAccountInput = {}
    const changes: AccountChanges = {}

    if (usernameChanged) {
      payload.username = trimmedUsername
      changes.username = { from: account.username, to: trimmedUsername }
    }
    if (emailToUpdate) {
      payload.email = emailToUpdate
      changes.email = { from: account.email, to: emailToUpdate }
    }
    if (passwordToUpdate) {
      payload.password = passwordToUpdate
      changes.password = true
    }

    setPending({ payload, changes })
  }

  async function confirmUpdate() {
    if (!pending) return
    const updated = await updateAccount(pending.payload)

    const didChangeUsername = pending.payload.username !== undefined
    const didChangeEmail = pending.payload.email !== undefined
    const didChangePassword = pending.payload.password !== undefined

    setUsername(updated.username)
    setEditingEmail(false)
    setNewEmail("")
    setEditingPassword(false)
    setNewPassword("")
    setConfirmPassword("")
    if (didChangeEmail) setRevealedEmail(false)
    setErrors({})
    setPending(null)
    setSaved({
      name: updated.username,
      changes: {
        username: didChangeUsername,
        email: didChangeEmail,
        password: didChangePassword,
      },
    })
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
            <p className="mt-0.5 text-sm text-slate-500">Your avatar is based on your username.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="space-y-4 border-t border-slate-200 px-5 py-5 sm:px-6">
            <div>
              <label htmlFor="profile-name" className="block text-sm font-medium text-slate-700">
                Username
              </label>
              <input
                id="profile-name"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value)
                  setErrors((prev) => ({ ...prev, username: undefined, form: undefined }))
                }}
                aria-invalid={Boolean(errors.username)}
                aria-describedby={errors.username ? "profile-name-error" : "profile-name-hint"}
                autoComplete="username"
                placeholder="Your username"
                className={`${inputBase} mt-1.5 ${errors.username ? inputError : inputOk}`}
              />
              {errors.username ? (
                <p id="profile-name-error" className="mt-1.5 text-xs text-red-600">
                  {errors.username}
                </p>
              ) : (
                <p id="profile-name-hint" className="mt-1.5 text-xs text-slate-500">
                  This is the name shown on your dashboard greeting.
                </p>
              )}
            </div>
          </div>

          <div className="border-t border-slate-200 px-5 py-5 sm:px-6">
            <h3 className="text-sm font-semibold text-slate-900">Account details</h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Private by default. Reveal only when you need to check them.
            </p>

            <div className="mt-4 space-y-5">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-700">Email</p>
                    <p className="mt-0.5 break-all font-mono text-sm text-slate-900">
                      {revealedEmail ? user.email : maskEmail(user.email)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (revealedEmail) {
                          setRevealedEmail(false)
                        } else {
                          setRevealOpen(true)
                        }
                      }}
                      className={actionButton}
                    >
                      {revealedEmail ? "Hide email" : "Show email"}
                    </button>
                    <button
                      type="button"
                      onClick={toggleEmailEdit}
                      aria-label={editingEmail ? "Cancel editing email" : "Edit email"}
                      className={actionButton}
                    >
                      {editingEmail ? "Cancel" : "Edit"}
                    </button>
                  </div>
                </div>

                {editingEmail && (
                  <div className="mt-3">
                    <label
                      htmlFor="profile-email"
                      className="block text-sm font-medium text-slate-700"
                    >
                      New email address
                    </label>
                    <input
                      id="profile-email"
                      type="email"
                      value={newEmail}
                      onChange={(e) => {
                        setNewEmail(e.target.value)
                        setErrors((prev) => ({ ...prev, email: undefined, form: undefined }))
                      }}
                      autoComplete="email"
                      placeholder="new@example.com"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? "profile-email-error" : "profile-email-hint"}
                      className={`${inputBase} mt-1.5 ${errors.email ? inputError : inputOk}`}
                    />
                    {errors.email ? (
                      <p id="profile-email-error" className="mt-1.5 text-xs text-red-600">
                        {errors.email}
                      </p>
                    ) : (
                      <p id="profile-email-hint" className="mt-1.5 text-xs text-slate-500">
                        Your current email stays active until you save.
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-700">Password</p>
                    <p className="mt-0.5 font-mono text-sm tracking-widest text-slate-900">
                      {MASKED_PASSWORD}
                    </p>
                    <p className="mt-1 max-w-sm text-xs text-slate-500">
                      Stored as a one-way hash, so your current password can't be shown. You can set
                      a new password instead.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={togglePasswordEdit}
                    aria-label={editingPassword ? "Cancel changing password" : "Change password"}
                    className={`${actionButton} shrink-0`}
                  >
                    {editingPassword ? "Cancel" : "Change"}
                  </button>
                </div>

                {editingPassword && (
                  <div className="mt-3 space-y-4">
                    <div>
                      <label
                        htmlFor="profile-password"
                        className="block text-sm font-medium text-slate-700"
                      >
                        New password
                      </label>
                      <input
                        id="profile-password"
                        type="password"
                        value={newPassword}
                        onChange={(e) => {
                          setNewPassword(e.target.value)
                          setErrors((prev) => ({
                            ...prev,
                            password: undefined,
                            confirmPassword: undefined,
                            form: undefined,
                          }))
                        }}
                        autoComplete="new-password"
                        placeholder="At least 8 characters"
                        aria-invalid={Boolean(errors.password)}
                        aria-describedby={
                          errors.password ? "profile-password-error" : "profile-password-hint"
                        }
                        className={`${inputBase} mt-1.5 ${errors.password ? inputError : inputOk}`}
                      />
                      {errors.password ? (
                        <p id="profile-password-error" className="mt-1.5 text-xs text-red-600">
                          {errors.password}
                        </p>
                      ) : (
                        <p id="profile-password-hint" className="mt-1.5 text-xs text-slate-500">
                          Use at least 8 characters.
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="profile-confirm-password"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Confirm new password
                      </label>
                      <input
                        id="profile-confirm-password"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value)
                          setErrors((prev) => ({
                            ...prev,
                            confirmPassword: undefined,
                            form: undefined,
                          }))
                        }}
                        autoComplete="new-password"
                        placeholder="Re-enter new password"
                        aria-invalid={Boolean(errors.confirmPassword)}
                        aria-describedby={
                          errors.confirmPassword ? "profile-confirm-password-error" : undefined
                        }
                        className={`${inputBase} mt-1.5 ${errors.confirmPassword ? inputError : inputOk}`}
                      />
                      {errors.confirmPassword && (
                        <p
                          id="profile-confirm-password-error"
                          className="mt-1.5 text-xs text-red-600"
                        >
                          {errors.confirmPassword}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 px-5 py-4 sm:px-6">
            {errors.form && (
              <p
                role="alert"
                className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
              >
                {errors.form}
              </p>
            )}
            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-full bg-rose-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 focus-visible:ring-offset-2"
              >
                Save changes
              </button>
            </div>
          </div>
        </form>
      </section>

      <TransactionLog transactions={transactions} />

      {revealOpen && (
        <RevealEmailDialog
          onCancel={() => setRevealOpen(false)}
          onReveal={() => {
            setRevealOpen(false)
            setRevealedEmail(true)
          }}
        />
      )}

      {pending && (
        <AccountUpdateDialog
          changes={pending.changes}
          onCancel={() => setPending(null)}
          onConfirm={confirmUpdate}
        />
      )}

      {saved && (
        <ProfileSavedDialog
          name={saved.name}
          changes={saved.changes}
          onClose={() => setSaved(null)}
        />
      )}
    </div>
  )
}
