import { Outlet, NavLink } from 'react-router'

const NAV_ITEMS = [
  { to: '/', label: "Dashboard", end: true },
  { to: '/home', label: "Home" },
  {to: '/profile', label: "Profile"}
]

export default function AppShell() {
  return (
    <div className='flex min-h-screen'>
      <aside className='w-54 border-r border-slate-300 p-4'>
        <nav aria-label='Sidebar'>
          <div className='flex items-center gap-1'>
            <img
              src="public/sauli_black_logo.png"
              width={40}
              height={40}
              alt="Sauli Logo"
            />
            <p>Sauli</p>
          </div>
          <ul className='mt-4.5 space-y-3'>
            {
              NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      isActive ? "block font-bold text-rose-400" : "block"
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))
            }
          </ul>
        </nav>
      </aside>
      <main><Outlet/></main>
    </div>
  )
}
