import { Activity, Flame, LayoutDashboard, LogOut, Search, ShieldCheck, UserPlus, Users, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'

export default function Sidebar({ open, onClose, onLogout }) {
  return (
    <aside className={`z-[5] flex w-[260px] shrink-0 flex-col bg-[#0b1f3a] px-4 pt-7 pb-5 text-[#dbeafe] max-[800px]:fixed max-[800px]:inset-y-0 max-[800px]:left-0 max-[800px]:-translate-x-full max-[800px]:transition-transform max-[800px]:duration-200 ${open ? 'max-[800px]:translate-x-0' : ''}`}>
      {/* Brand Logo Header */}
      <div className="flex items-center gap-3 px-2 pb-8">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#2563eb] text-white shadow-sm">
          <Flame size={23} fill="currentColor" />
        </div>
        <div>
          <strong className="font-[Space_Grotesk] text-[17px] font-bold tracking-[.5px] text-white">
            AERO<span className="text-[#60a5fa]">GUARD</span>
          </strong>
          <small className="mt-0.5 block text-[10px] font-medium tracking-[.4px] text-[#91a9c5]">
            Fire &amp; Rescue
          </small>
        </div>
        <button
          className="relative ml-auto hidden cursor-pointer border-0 bg-transparent p-2 text-[#adb8bb] max-[800px]:block"
          onClick={onClose}
          aria-label="Close sidebar"
        >
          <X size={19} />
        </button>
      </div>

      {/* Main Navigation */}
      <nav className="flex flex-1 flex-col">
        <p className="px-3 mb-3.5 text-[10px] font-bold uppercase tracking-[1.4px] text-[#7ea0c7]">
          Command Centre
        </p>

        <div className="flex flex-col gap-2.5">
          <NavLink
            className={({ isActive }) =>
              `flex items-center gap-3.5 rounded-lg px-3.5 py-3 text-sm font-medium transition duration-150 ${
                isActive
                  ? 'bg-[#17345a] text-white shadow-[inset_3.5px_0_0_#3b82f6]'
                  : 'text-[#c1d2e6] hover:bg-[#152744] hover:text-white'
              }`
            }
            end
            to="/"
          >
            <LayoutDashboard size={19} className="shrink-0" />
            <span>Overview</span>
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              `flex items-center gap-3.5 rounded-lg px-3.5 py-3 text-sm font-medium transition duration-150 ${
                isActive
                  ? 'bg-[#17345a] text-white shadow-[inset_3.5px_0_0_#3b82f6]'
                  : 'text-[#c1d2e6] hover:bg-[#152744] hover:text-white'
              }`
            }
            to="/search"
            end
          >
            <Search size={19} className="shrink-0" />
            <span>Employee search</span>
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              `flex items-center gap-3.5 rounded-lg px-3.5 py-3 text-sm font-medium transition duration-150 ${
                isActive
                  ? 'bg-[#17345a] text-white shadow-[inset_3.5px_0_0_#3b82f6]'
                  : 'text-[#c1d2e6] hover:bg-[#152744] hover:text-white'
              }`
            }
            to="/employees"
            end
          >
            <Users size={19} className="shrink-0" />
            <span>Employee directory</span>
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              `flex items-center gap-3.5 rounded-lg px-3.5 py-3 text-sm font-medium transition duration-150 ${
                isActive
                  ? 'bg-[#17345a] text-white shadow-[inset_3.5px_0_0_#3b82f6]'
                  : 'text-[#c1d2e6] hover:bg-[#152744] hover:text-white'
              }`
            }
            to="/employees/new"
            end
          >
            <UserPlus size={19} className="shrink-0" />
            <span>Add employee</span>
          </NavLink>
        </div>

        {onLogout && (
          <div className="mt-auto pt-6 pb-2">
            <button
              type="button"
              onClick={onLogout}
              className="flex w-full items-center gap-3.5 rounded-lg px-3.5 py-3 text-left text-sm font-medium text-[#fca5a5] transition hover:bg-red-500/10 hover:text-red-300"
            >
              <LogOut size={19} className="shrink-0" />
              <span>Sign out</span>
            </button>
          </div>
        )}
      </nav>

      {/* Footer System Status */}
      <div className="mt-2 flex items-center gap-3 border-t border-[#1e3456] px-3 pt-4">
        <div className="text-[#60a5fa]">
          <ShieldCheck size={18} />
        </div>
        <div>
          <strong className="block text-[11px] font-semibold text-[#eaf3ff]">System status</strong>
          <span className="mt-0.5 block text-[10px] text-[#91a9c5]">All services operational</span>
        </div>
        <Activity size={17} className="ml-auto text-[#60a5fa]" />
      </div>
    </aside>
  )
}
