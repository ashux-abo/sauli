import { useState } from "react"
import { Navigate, useNavigate } from "react-router"
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  EyeOff,
  Lock,
  ShieldCheck,
  Wallet,
  type LucideIcon,
} from "lucide-react"
import type { Route } from "./+types/onboarding"
import { PersonAvatar } from "~/components/dashboard/PersonAvatar"
import { useAuth } from "~/lib/auth"

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Welcome · Sauli" },
    { name: "description", content: "Set up your Sauli profile in three quick steps." },
  ]
}

const STEPS = [
  {
    eyebrow: "Welcome to Sauli",
    title: "What do you want me to call you?",
    description:
      "Pick the name you'd like Sauli to use. It's what you'll see in your dashboard greeting and on your profile.",
    illustration: "/illustrations/onboarding-name.svg",
    alt: "Sketch illustration of a person taking a selfie",
  },
  {
    eyebrow: "One calm place",
    title: "Track what you lend and borrow",
    description:
      "Keep money and items in one simple list, without the awkward follow-ups.",
    illustration: "/illustrations/onboarding-track.svg",
    alt: "Sketch illustration of a person reading beside a plan",
  },
  {
    eyebrow: "Private by default",
    title: "Your records belong to you",
    description:
      "Every person, entry, and payment is tied to your account. No one else can see them.",
    illustration: "/illustrations/onboarding-private.svg",
    alt: "Sketch illustration of a person holding a heart",
  },
]

const OVERVIEW_POINTS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: BookOpen,
    title: "Record money or items",
    body: "Add who it's with, what it's for, and an optional due date.",
  },
  {
    icon: Wallet,
    title: "See the whole picture",
    body: "Your dashboard totals what you're owed and what you owe.",
  },
  {
    icon: CheckCircle2,
    title: "Close the loop",
    body: "Mark returns and log payments whenever they happen.",
  },
]

const PRIVACY_POINTS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Lock,
    title: "Only you can open your ledger",
    body: "Sign in with your account to view or change anything.",
  },
  {
    icon: EyeOff,
    title: "Account details stay masked",
    body: "Your email is hidden behind a confirmation phrase, and passwords are stored as secure hashes.",
  },
  {
    icon: ShieldCheck,
    title: "Update your details anytime",
    body: "Change your name, email, or password from Profile.",
  },
]

const inputBase =
  "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2"
const inputOk = "border-slate-300 focus:border-rose-400 focus:ring-rose-100"
const inputError = "border-red-300 focus:border-red-400 focus:ring-red-100"

function nameProblem(value: string) {
  if (!value) return "Enter the name you'd like to be called."
  if (Array.from(value).length > 50) return "Use 50 characters or fewer."
  return null
}

function errorMessage(err: unknown, fallback: string) {
  if (err instanceof Error && err.message && !/failed to fetch|networkerror/i.test(err.message)) {
    return err.message
  }
  return fallback
}

export default function Onboarding() {
  const { user, loading, completeOnboarding, logout } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [name, setName] = useState("")
  const [nameError, setNameError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-10">
        <p className="text-sm text-slate-500">Checking your account...</p>
      </main>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (user.onboarding_completed) {
    return <Navigate to="/" replace />
  }

  const current = STEPS[step]
  const trimmedName = name.trim()
  const isLastStep = step === STEPS.length - 1

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitError(null)

    if (step === 0) {
      const problem = nameProblem(trimmedName)
      if (problem) {
        setNameError(problem)
        return
      }
      setNameError(null)
    }

    if (!isLastStep) {
      setStep(step + 1)
      return
    }

    const problem = nameProblem(trimmedName)
    if (problem) {
      setStep(0)
      setNameError(problem)
      return
    }

    if (saving) return
    setSaving(true)
    try {
      await completeOnboarding(trimmedName)
      navigate("/", { replace: true })
    } catch (err) {
      setSubmitError(
        errorMessage(
          err,
          "We couldn't finish setting up your profile. Check your connection and try again.",
        ),
      )
      setSaving(false)
    }
  }

  function goBack() {
    if (saving) return
    setSubmitError(null)
    setStep((value) => Math.max(0, value - 1))
  }

  async function handleSignOut() {
    setSigningOut(true)
    try {
      await logout()
    } catch {
      // Auth state is cleared even if the request fails, so the guard still signs the user out.
    } finally {
      setSigningOut(false)
      navigate("/login", { replace: true })
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50/70 px-4 py-8 sm:py-10">
      <div className="w-full max-w-4xl">
        <header className="mb-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src="/sauli_black_logo.png" width={36} height={36} alt="Sauli logo" />
            <span className="text-lg font-bold tracking-tight text-slate-900">Sauli</span>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut || saving}
            className="rounded-full px-3 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:bg-white hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {signingOut ? "Signing out..." : "Sign out"}
          </button>
        </header>

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="grid md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
            <div className="relative flex min-h-[210px] items-center justify-center overflow-hidden bg-gradient-to-br from-rose-100 via-rose-50 to-slate-100 p-6 md:min-h-[580px] md:p-10">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/60 blur-2xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-20 -right-12 h-64 w-64 rounded-full bg-rose-200/60 blur-2xl"
              />
              <img
                key={current.illustration}
                src={current.illustration}
                alt={current.alt}
                className="onboarding-illustration relative z-10 h-auto w-full max-w-[225px] md:max-w-[340px]"
              />
            </div>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col justify-between p-6 sm:p-8 md:p-10"
            >
              <div>
                <div className="flex items-center gap-4">
                  <div aria-hidden="true" className="flex flex-1 gap-1.5">
                    {STEPS.map((item, index) => (
                      <span
                        key={item.title}
                        className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                          index <= step ? "bg-rose-500" : "bg-slate-200"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="shrink-0 text-xs font-medium text-slate-500">
                    Step {step + 1} of {STEPS.length}
                  </p>
                </div>

                <div key={step} className="onboarding-step mt-7">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-rose-600">
                    {current.eyebrow}
                  </p>
                  <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    {current.title}
                  </h1>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {current.description}
                  </p>

                  {step === 0 && (
                    <div className="mt-6">
                      <label
                        htmlFor="onboarding-name"
                        className="block text-sm font-medium text-slate-700"
                      >
                        Your name or nickname
                      </label>
                      <div className="mt-2 flex items-center gap-3">
                        <PersonAvatar name={trimmedName || "?"} size="lg" />
                        <input
                          id="onboarding-name"
                          type="text"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value)
                            setNameError(null)
                            setSubmitError(null)
                          }}
                          autoFocus
                          autoComplete="nickname"
                          maxLength={50}
                          placeholder="e.g. Maya"
                          aria-invalid={Boolean(nameError)}
                          aria-describedby={nameError ? "onboarding-name-error" : "onboarding-name-hint"}
                          className={`${inputBase} ${nameError ? inputError : inputOk}`}
                        />
                      </div>
                      {nameError ? (
                        <p id="onboarding-name-error" role="alert" className="mt-1.5 text-xs text-red-600">
                          {nameError}
                        </p>
                      ) : (
                        <p id="onboarding-name-hint" className="mt-1.5 text-xs text-slate-500">
                          You can change this anytime from Profile.
                        </p>
                      )}
                    </div>
                  )}

                  {step === 1 && (
                    <ul className="mt-6 space-y-3">
                      {OVERVIEW_POINTS.map(({ icon: Icon, title, body }) => (
                        <li
                          key={title}
                          className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3"
                        >
                          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                            <Icon aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{title}</p>
                            <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{body}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}

                  {step === 2 && (
                    <>
                      <div className="mt-6 flex items-center gap-3 rounded-2xl border border-rose-100 bg-rose-50/70 px-4 py-3.5">
                        <PersonAvatar name={trimmedName || user.username} size="md" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            You're all set, {trimmedName || user.username}.
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            We'll greet you this way on your dashboard.
                          </p>
                        </div>
                      </div>

                      <ul className="mt-4 space-y-3">
                        {PRIVACY_POINTS.map(({ icon: Icon, title, body }) => (
                          <li key={title} className="flex items-start gap-3">
                            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                              <Icon aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
                            </span>
                            <div>
                              <p className="text-sm font-semibold text-slate-900">{title}</p>
                              <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{body}</p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              </div>

              <div className="mt-8">
                {submitError && (
                  <p
                    role="alert"
                    className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
                  >
                    {submitError}
                  </p>
                )}

                <div className="flex items-center justify-between gap-3">
                  {step > 0 ? (
                    <button
                      type="button"
                      onClick={goBack}
                      disabled={saving}
                      className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                      Back
                    </button>
                  ) : (
                    <span />
                  )}

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 rounded-full bg-rose-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isLastStep
                      ? saving
                        ? "Setting things up..."
                        : "Go to dashboard"
                      : "Continue"}
                    {!saving &&
                      (isLastStep ? (
                        <Check aria-hidden="true" className="h-4 w-4" />
                      ) : (
                        <ArrowRight aria-hidden="true" className="h-4 w-4" />
                      ))}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </section>
      </div>
    </main>
  )
}
