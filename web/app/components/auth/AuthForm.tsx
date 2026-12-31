import { useState } from "react"
import { Link, Navigate, useNavigate } from "react-router"
import { useAuth } from "~/lib/auth"

interface Props {
  mode: "login" | "register"
}

interface FieldErrors {
  username?: string
  email?: string
  password?: string
}

const inputBase =
  "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2"
const inputOk = "border-slate-300 focus:border-rose-400 focus:ring-rose-100"
const inputError = "border-red-300 focus:border-red-400 focus:ring-red-100"

function errorMessage(err: unknown, fallback: string) {
  if (err instanceof Error && err.message && !/failed to fetch|networkerror/i.test(err.message)) {
    return err.message
  }
  return fallback
}

export function AuthForm({ mode }: Props) {
  const { user, loading, login, register } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const isRegister = mode === "register"

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-10">
        <p className="text-sm text-slate-500">Checking your account...</p>
      </main>
    )
  }

  if (user) return <Navigate to="/" replace />

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const trimmedUsername = username.trim()
    const trimmedEmail = email.trim()
    const nextErrors: FieldErrors = {}

    if (isRegister) {
      if (!trimmedUsername) {
        nextErrors.username = "Enter a username."
      } else if (trimmedUsername.length > 50) {
        nextErrors.username = "Use 50 characters or fewer."
      }
    }

    if (!trimmedEmail) {
      nextErrors.email = "Enter your email address."
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address."
    }

    if (!password) {
      nextErrors.password = "Enter your password."
    } else if (isRegister && password.length < 8) {
      nextErrors.password = "Use at least 8 characters."
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    setFormError(null)
    try {
      if (isRegister) {
        await register({ username: trimmedUsername, email: trimmedEmail, password })
      } else {
        await login({ email: trimmedEmail, password })
      }
      navigate("/", { replace: true })
    } catch (err) {
      setFormError(
        errorMessage(
          err,
          isRegister
            ? "We couldn't create your account. Check your connection and try again."
            : "We couldn't sign you in. Check your connection and try again.",
        ),
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50/70 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2">
          <img src="/sauli_black_logo.png" width={36} height={36} alt="Sauli logo" />
          <span className="text-lg font-bold tracking-tight text-slate-900">Sauli</span>
        </div>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-xl font-bold text-slate-900">
            {isRegister ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isRegister
              ? "Start keeping your records in one calm place."
              : "Sign in to see what you've lent and borrowed."}
          </p>

          <form onSubmit={submit} noValidate className="mt-6 space-y-4">
            {isRegister && (
              <div>
                <label htmlFor="auth-username" className="block text-sm font-medium text-slate-700">
                  Username
                </label>
                <input
                  id="auth-username"
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value)
                    setErrors((prev) => ({ ...prev, username: undefined }))
                    setFormError(null)
                  }}
                  autoComplete="username"
                  placeholder="What should we call you?"
                  aria-invalid={Boolean(errors.username)}
                  aria-describedby={errors.username ? "auth-username-error" : "auth-username-hint"}
                  className={`${inputBase} mt-1.5 ${errors.username ? inputError : inputOk}`}
                />
                {errors.username ? (
                  <p id="auth-username-error" className="mt-1.5 text-xs text-red-600">
                    {errors.username}
                  </p>
                ) : (
                  <p id="auth-username-hint" className="mt-1.5 text-xs text-slate-500">
                    This is the name shown on your dashboard and profile.
                  </p>
                )}
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-sm font-medium text-slate-700">
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setErrors((prev) => ({ ...prev, email: undefined }))
                  setFormError(null)
                }}
                autoComplete="email"
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "auth-email-error" : undefined}
                className={`${inputBase} mt-1.5 ${errors.email ? inputError : inputOk}`}
              />
              {errors.email && (
                <p id="auth-email-error" className="mt-1.5 text-xs text-red-600">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-sm font-medium text-slate-700">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setErrors((prev) => ({ ...prev, password: undefined }))
                  setFormError(null)
                }}
                autoComplete={isRegister ? "new-password" : "current-password"}
                placeholder={isRegister ? "At least 8 characters" : "Your password"}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? "auth-password-error" : undefined}
                className={`${inputBase} mt-1.5 ${errors.password ? inputError : inputOk}`}
              />
              {errors.password ? (
                <p id="auth-password-error" className="mt-1.5 text-xs text-red-600">
                  {errors.password}
                </p>
              ) : (
                isRegister && (
                  <p id="auth-password-hint" className="mt-1.5 text-xs text-slate-500">
                    Use at least 8 characters.
                  </p>
                )
              )}
            </div>

            {formError && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
              >
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-rose-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? isRegister
                  ? "Creating account..."
                  : "Signing in..."
                : isRegister
                  ? "Create account"
                  : "Sign in"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-500">
            {isRegister ? (
              <>
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-medium text-rose-600 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
                >
                  Sign in
                </Link>
              </>
            ) : (
              <>
                New to Sauli?{" "}
                <Link
                  to="/register"
                  className="font-medium text-rose-600 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
                >
                  Create an account
                </Link>
              </>
            )}
          </p>
        </section>
      </div>
    </main>
  )
}
