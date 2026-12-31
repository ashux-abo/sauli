import { useState } from 'react'
import { Navigate, Outlet, NavLink, useNavigate } from 'react-router'
import { House, LayoutDashboard, LogOut, UserRound, type LucideIcon } from 'lucide-react'
import { useAuth } from '~/lib/auth'
import { LedgerProvider } from '~/lib/ledger'

const NAV_ITEMS: { to: string; label: string; icon: LucideIcon; end?: boolean }[] = [
  { to: '/', label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: '/home', label: "Home", icon: House },
  { to: '/profile', label: "Profile", icon: UserRound },
]

export default function AppShell() {
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()
  const [signingOut, setSigningOut] = useState(false)

  if (loading) {
    return (
      <main className='flex min-h-screen items-center justify-center px-4 py-10'>
        <p className='text-sm text-slate-500'>Checking your account...</p>
      </main>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!user.onboarding_completed) {
    return <Navigate to="/onboarding" replace />
  }

  async function handleLogout() {
    setSigningOut(true)
    try {
      await logout()
    } catch {
      // Auth state is cleared even if the request fails, so the guard still signs the user out.
    } finally {
      setSigningOut(false)
      navigate('/login', { replace: true })
    }
  }

  return (
    <div className='flex min-h-screen'>
      <aside className='flex w-56 shrink-0 flex-col border-r border-slate-200 bg-white p-4'>
        <nav aria-label='Sidebar' className='flex-1'>
          <div className='flex items-center gap-2 px-2'>
            <img
              src="/sauli_black_logo.png"
              width={36}
              height={36}
              alt="Sauli logo"
            />
            <span className='text-lg font-bold tracking-tight text-slate-900'>Sauli</span>
          </div>
          <ul className='mt-6 space-y-1'>
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 ${
                      isActive
                        ? "bg-rose-50 font-semibold text-rose-700"
                        : "font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        aria-hidden="true"
                        strokeWidth={1.9}
                        className={`h-[18px] w-[18px] shrink-0 transition-[transform,color] duration-200 ease-out motion-safe:group-hover:scale-110 ${
                          isActive ? "text-rose-500" : "text-slate-400 group-hover:text-rose-500"
                        }`}
                      />
                      <span className='transition-transform duration-200 ease-out motion-safe:group-hover:translate-x-0.5'>
                        {label}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`ml-auto h-1.5 w-1.5 rounded-full bg-rose-400 transition-all duration-200 ${
                          isActive
                            ? "scale-100 opacity-100"
                            : "scale-0 opacity-0 group-hover:scale-75 group-hover:opacity-50"
                        }`}
                      />
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className='mt-6 border-t border-slate-200 pt-4'>
          <p className='truncate px-3 text-xs text-slate-500' title={user.username}>
            Signed in as {user.username}
          </p>
          <button
            type='button'
            onClick={handleLogout}
            disabled={signingOut}
            className='group mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors duration-200 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 disabled:cursor-not-allowed disabled:opacity-50'
          >
            <LogOut
              aria-hidden='true'
              strokeWidth={1.9}
              className='h-[18px] w-[18px] shrink-0 text-slate-400 transition-colors duration-200 group-hover:text-rose-500'
            />
            <span>{signingOut ? 'Signing out...' : 'Sign out'}</span>
          </button>
        </div>
      </aside>
      <main className='min-w-0 flex-1'>
        <LedgerProvider>
          <Outlet />
        </LedgerProvider>
      </main>
    </div>
  )
}
