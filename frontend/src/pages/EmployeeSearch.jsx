import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Loader2, Search } from 'lucide-react'
import SearchBar from '../components/SearchBar'
import EmployeeCard from '../components/EmployeeCard'
import { getEmployee } from '../services/api'

export default function EmployeeSearch({ records = [] }) {
  const initial = new URLSearchParams(useLocation().search).get('epf') || ''
  const [query, setQuery] = useState(initial)
  const [remoteResult, setRemoteResult] = useState(null)
  const [isSearching, setIsSearching] = useState(false)

  // Clean query for matching
  const cleanQuery = query.trim().toLowerCase()
  const cleanAlnum = cleanQuery.replace(/[^a-z0-9]/g, '')

  // Real-time matching against records in memory
  const localMatches = useMemo(() => {
    if (!cleanQuery || !records.length) return []

    // 1. Exact match (case-insensitive)
    const exact = records.filter(
      (emp) => emp.epf && emp.epf.trim().toLowerCase() === cleanQuery
    )
    if (exact.length > 0) return exact

    // 2. Alphanumeric match (ignoring dashes/spaces, e.g. EPF001 vs EPF-001)
    if (cleanAlnum) {
      const alnum = records.filter(
        (emp) => emp.epf && emp.epf.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() === cleanAlnum
      )
      if (alnum.length > 0) return alnum
    }

    // 3. Substring match as the user types
    return records.filter((emp) => {
      const epfLower = (emp.epf || '').toLowerCase()
      const epfAlnum = epfLower.replace(/[^a-z0-9]/g, '')
      return epfLower.includes(cleanQuery) || (cleanAlnum && epfAlnum.includes(cleanAlnum))
    })
  }, [cleanQuery, cleanAlnum, records])

  // If not found locally, attempt a debounced remote API lookup
  useEffect(() => {
    if (!cleanQuery || localMatches.length > 0) {
      setRemoteResult(null)
      setIsSearching(false)
      return
    }

    setIsSearching(true)
    const timer = setTimeout(async () => {
      try {
        const data = await getEmployee(cleanQuery)
        setRemoteResult(data || null)
      } catch {
        setRemoteResult(null)
      } finally {
        setIsSearching(false)
      }
    }, 250)

    return () => clearTimeout(timer)
  }, [cleanQuery, localMatches.length])

  // Results to display
  const results = localMatches.length > 0 
    ? localMatches 
    : remoteResult 
      ? [remoteResult] 
      : []

  const handleSubmit = (event) => {
    if (event) event.preventDefault()
  }

  const handleClear = () => {
    setQuery('')
    setRemoteResult(null)
    setIsSearching(false)
  }

  return (
    <>
      <section className="mb-[26px]">
        <p className="mb-[7px] text-[10px] font-bold tracking-[1.2px] text-[#2563eb]">
          PERSONNEL LOOKUP
        </p>
        <h2 className="mb-2 font-[Space_Grotesk] text-[30px] font-semibold leading-[1.2] text-[#10213f] max-[560px]:text-[25px]">
          Employee search
        </h2>
        <p className="mb-0 text-sm text-[#62738b]">
          Retrieve a complete personnel record using an EPF number.
        </p>
      </section>

      <section className="mt-[29px] max-w-[720px] rounded-md border border-[#dce5f1] border-t-[3px] border-t-[#38bdf8] bg-white px-[27px] pt-[25px] pb-[18px] shadow-[0_8px_22px_rgba(25,61,101,.055)] max-[560px]:px-[15px] max-[560px]:pt-[19px] max-[560px]:pb-[15px]">
        <div className="mb-[22px] flex items-center gap-3">
          <div className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-md bg-[#f9eae8] text-[#2563eb]">
            <Search size={20} />
          </div>
          <div>
            <h3 className="mb-[5px] font-[Space_Grotesk] text-lg font-semibold leading-[1.3] text-[#10213f]">
              Search by EPF number
            </h3>
            <p className="m-0 text-[13px] text-[#62738b]">
              EPF numbers are formatted like AFR-00124.
            </p>
          </div>
        </div>

        <SearchBar
          value={query}
          onChange={setQuery}
          onSubmit={handleSubmit}
          placeholder="Type EPF number to search instantly..."
        />
      </section>

      {/* Instant real-time output */}
      {results.length > 0 ? (
        <div className="space-y-4">
          {results.map((emp) => (
            <EmployeeCard key={emp.epf || emp.id} employee={emp} />
          ))}
        </div>
      ) : isSearching ? (
        <div className="max-w-[720px] px-5 py-[65px] text-center text-xs text-[#7488a2]">
          <Loader2 size={24} className="mx-auto mb-2 animate-spin text-[#2563eb]" />
          <p>Searching records for <strong>{query}</strong>...</p>
        </div>
      ) : cleanQuery ? (
        <div className="max-w-[720px] px-5 py-[65px] text-center">
          <div className="mx-auto mb-0 grid h-[49px] w-[49px] place-items-center rounded-full bg-[#f9e8e5] text-[#2563eb]">
            <Search size={24} />
          </div>
          <h3 className="mb-[7px] mt-[13px] font-[Space_Grotesk] text-lg font-semibold text-[#10213f]">
            Employee not found
          </h3>
          <p className="mb-[19px] text-xs text-[#62738b]">
            We couldn't find a record matching <strong>{query}</strong>.
          </p>
          <button
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-[5px] border border-[#dce5f1] bg-white px-4 py-[11px] text-[13px] font-semibold text-[#365879] hover:border-[#93c5fd] hover:bg-[#eff6ff] hover:text-[#1d4ed8]"
            onClick={handleClear}
            type="button"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="max-w-[720px] px-5 py-[65px] text-center text-xs text-[#a0abad]">
          <Search size={30} className="mx-auto mb-2 opacity-50" />
          <p className="text-xs text-[#a0abad]">Enter an EPF number above to begin.</p>
        </div>
      )}
    </>
  )
}
