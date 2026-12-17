import { LogOut, Plane, User } from 'lucide-react'

export default function Header({ authSession, onLogout, onMenu }) {
  return (
    <header className="flex min-h-[88px] items-center justify-between border-b border-[#dce5f1] bg-white px-[5.3%] shadow-[0_1px_0_rgba(11,31,58,.04),0_8px_24px_rgba(20,52,90,.04)] max-[560px]:min-h-[72px] max-[560px]:px-5">
      <div className="flex items-center gap-3">
        {onMenu && (
          <button
            type="button"
            onClick={onMenu}
            className="hidden rounded-lg p-2 text-[#607898] hover:bg-slate-100 max-[800px]:block"
            aria-label="Open sidebar menu"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        )}
        <h1 className="relative m-0 pl-[17px] font-[Space_Grotesk] text-[clamp(20px,2.1vw,28px)] font-semibold tracking-[.1px] leading-[1.2] text-[#10213f] max-[560px]:pl-[13px] max-[560px]:text-xl">
          <span className="absolute top-1 bottom-1 left-0 w-1 rounded-sm bg-[#2563eb] max-[560px]:w-[3px]" aria-hidden="true" />
          Airport Fire <span className="font-[DM_Sans] font-semibold">&amp;</span> Rescue Service
        </h1>
      </div>

      <div className="flex items-center gap-4">
        {authSession && (
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/70 py-1.5 px-3 text-xs text-[#1e3a8a]">
              <User size={14} className="text-[#2563eb]" />
              <span className="font-semibold">
                {authSession.epfNumber ? `EPF: ${authSession.epfNumber}` : 'Service Officer'}
              </span>
            </div>
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                title="Log out from system"
                className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50/80 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 hover:text-red-800"
              >
                <LogOut size={14} />
                <span>Logout</span>
              </button>
            )}
          </div>
        )}
        <Plane className="shrink-0 text-[#2563eb]" size={36} aria-hidden="true" />
      </div>
    </header>
  )
}
