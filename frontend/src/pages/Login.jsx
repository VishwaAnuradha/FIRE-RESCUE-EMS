import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, Flame, LockKeyhole, ShieldCheck, User } from 'lucide-react'
import { loginUser } from '../services/api'
import aaslLogo from '../assets/aasl-logo.png'

export default function Login({ onLoginSuccess }) {
  const navigate = useNavigate()
  const [epfNumber, setEpfNumber] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const trimmedEpf = epfNumber.trim()
    if (!trimmedEpf) {
      setError('EPF number is required to login to the system.')
      return
    }

    if (!password.trim()) {
      setError('Password is required to login to the system.')
      return
    }

    setLoading(true)
    try {
      const response = await loginUser({
        epfNumber: trimmedEpf,
        password: password
      })

      if (response && response.session) {
        sessionStorage.setItem('fireRescueAuth', JSON.stringify(response.session))
        localStorage.removeItem('fireRescueAuth')
        if (onLoginSuccess) {
          onLoginSuccess(response.session)
        }
        navigate('/')
      }
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please verify your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f3f6fb] px-5 py-10 font-[DM_Sans] text-[#10213f]">
      <div className="grid w-full max-w-[1050px] overflow-hidden rounded-[18px] bg-white shadow-[0_24px_70px_rgba(16,33,63,.12)] md:min-h-[620px] md:grid-cols-[1.05fr_.95fr]">
        <section className="relative flex min-h-[260px] flex-col justify-between overflow-hidden bg-[linear-gradient(145deg,#10213f_0%,#173b66_60%,#1d4d7b_100%)] p-8 text-white md:p-12">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/10" aria-hidden="true" />
          <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full border border-white/10" aria-hidden="true" />
          <div className="relative flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-white/10 text-[#93c5fd]">
              <Flame size={25} aria-hidden="true" />
            </div>
            <div>
              <p className="font-[Space_Grotesk] text-[15px] font-semibold leading-tight">Airport Fire &amp; Rescue</p>
              <p className="mt-1 text-[11px] tracking-[1.1px] text-blue-100/70">EMPLOYEE MANAGEMENT</p>
            </div>
          </div>
          <div className="relative mt-10 md:mt-0">
            <p className="mb-3 text-[11px] font-bold tracking-[2px] text-[#93c5fd]">SERVICE PERSONNEL PORTAL</p>
            <h1 className="max-w-[390px] font-[Space_Grotesk] text-[clamp(30px,5vw,46px)] font-semibold leading-[1.12]">
              Ready to serve.<br />Ready to respond.
            </h1>
            <p className="mt-5 max-w-[360px] text-sm leading-6 text-blue-100/75">
              A secure workspace for managing the people who keep our airport safe.
            </p>
          </div>
          <div className="relative mt-8 flex items-center gap-2 text-xs text-blue-100/75 md:mt-0">
            <ShieldCheck size={16} className="text-[#93c5fd]" aria-hidden="true" />
            <span>Fire &amp; Rescue Service</span>
          </div>
        </section>

        <section className="flex items-center justify-center px-7 py-10 sm:px-12 md:px-14">
          <div className="w-full max-w-[360px]">
            <div className="mb-6 flex flex-col items-center text-center">
              <img
                src={aaslLogo}
                alt="AASL Logo"
                className="h-11 sm:h-12 w-auto object-contain"
              />
              <p className="mt-2.5 font-[Open_Sans] text-[12px] font-semibold leading-snug text-[#10213f]">
                Airport &amp; Aviation Services<br />(Sri Lanka) (PVT) Limited
              </p>
            </div>

            <div className="mb-8">
              <p className="mb-2 text-[11px] font-bold tracking-[1.7px] text-[#2563eb]">PORTAL ACCESS</p>
              <h2 className="font-[Open_Sans] text-[30px] font-bold leading-tight text-[#10213f]">Sign in to system</h2>
              <p className="mt-2 text-sm text-[#74839a]">Enter your authorized EPF number and password to access the system.</p>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <label className="block text-[13px] font-semibold text-[#334766]" htmlFor="epfNumber">
                <span className="flex items-center justify-between">
                  <span>EPF Number</span>
                  <span className="text-[11px] font-semibold text-rose-500">Required</span>
                </span>
                <span className="relative mt-2 block">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#91a2b8]" size={17} aria-hidden="true" />
                  <input
                    id="epfNumber"
                    name="epfNumber"
                    type="text"
                    value={epfNumber}
                    onChange={(e) => setEpfNumber(e.target.value)}
                    autoComplete="username"
                    required
                    className="h-[48px] w-full rounded-lg border border-[#dce5f1] bg-white pl-11 pr-3 text-sm font-normal text-[#10213f] outline-none transition focus:border-[#60a5fa] focus:ring-4 focus:ring-blue-100"
                    placeholder="Enter your EPF number"
                  />
                </span>
              </label>

              <label className="block text-[13px] font-semibold text-[#334766]" htmlFor="password">
                <span className="flex items-center justify-between">
                  <span>Password</span>
                  <span className="text-[11px] font-semibold text-rose-500">Required</span>
                </span>
                <span className="relative mt-2 block">
                  <LockKeyhole className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#91a2b8]" size={17} aria-hidden="true" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                    className="h-[48px] w-full rounded-lg border border-[#dce5f1] bg-white pl-11 pr-11 text-sm font-normal text-[#10213f] outline-none transition focus:border-[#60a5fa] focus:ring-4 focus:ring-blue-100"
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#91a2b8] hover:text-[#334766] focus:outline-none"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </span>
              </label>

              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700" role="alert">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex h-[49px] w-full items-center justify-center gap-2 rounded-lg bg-[#2563eb] text-sm font-semibold text-white transition hover:bg-[#1d4ed8] focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:opacity-60"
              >
                {loading ? (
                  <span>Signing in...</span>
                ) : (
                  <>
                    Sign in
                    <ArrowRight size={17} aria-hidden="true" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-8 text-center text-xs text-[#91a0b4]">Airport Fire &amp; Rescue Service</p>
          </div>
        </section>
      </div>
    </main>
  )
}
