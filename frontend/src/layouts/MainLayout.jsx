import { useState } from 'react'
import Header from '../components/Header'
import Sidebar from '../components/Sidebar'

export default function MainLayout({ authSession, onLogout, children }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-[linear-gradient(135deg,#f4f7fb_0%,#eef4fb_52%,#f8fbff_100%)] font-[DM_Sans] text-sm leading-[1.5] text-[#10213f]">
      <Sidebar open={open} onClose={() => setOpen(false)} onLogout={onLogout} />
      <div className="min-w-0 flex-1 bg-[rgba(255,255,255,.24)]">
        <Header authSession={authSession} onLogout={onLogout} onMenu={() => setOpen(true)} />
        <main className="mx-auto max-w-[1300px] px-[5.3%] pt-[43px] pb-[70px] max-[800px]:px-5 max-[800px]:pt-[27px] max-[800px]:pb-[55px] max-[560px]:pt-[27px]">
          {children}
        </main>
      </div>
      {open && (
        <button
          type="button"
          className="fixed inset-0 z-[4] block border-0 bg-[#09111699]"
          onClick={() => setOpen(false)}
          aria-label="Close navigation"
        />
      )}
    </div>
  )
}
