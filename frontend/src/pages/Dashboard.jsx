import { useEffect, useState } from 'react'
import { BriefcaseBusiness, ChevronRight, Clock, ShieldCheck, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import StatCard from '../components/StatCard'
import EmployeeTable from '../components/EmployeeTable'

export default function Dashboard({ records }) {
  const active = records.filter((employee) => employee.status === 'Active').length
  const [currentDateTime, setCurrentDateTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const dayName = currentDateTime.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase()
  const dayNumber = String(currentDateTime.getDate()).padStart(2, '0')
  const monthName = currentDateTime.toLocaleDateString('en-US', { month: 'long' }).toUpperCase()
  const year = currentDateTime.getFullYear()
  const formattedDate = `${dayName} · ${dayNumber} ${monthName} ${year}`

  const hours = currentDateTime.getHours()
  let greeting = 'Good morning'
  if (hours >= 12 && hours < 17) {
    greeting = 'Good afternoon'
  } else if (hours >= 17) {
    greeting = 'Good evening'
  }

  const formattedTime = currentDateTime.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  })

  return (
    <>
      <section className="flex items-center justify-between rounded-[9px] bg-[linear-gradient(115deg,#0b1f3a,#123967)] px-[30px] py-7 text-white shadow-[0_14px_30px_rgba(11,31,58,.12)] max-[560px]:block max-[560px]:px-[18px] max-[560px]:py-[22px]">
        <div>
          <p className="mb-[7px] text-[10px] font-bold tracking-[1.2px] text-[#93c5fd]">
            {formattedDate}
          </p>
          <h2 className="mb-2 font-[Space_Grotesk] text-[30px] font-semibold leading-tight tracking-[-0.01em] text-white max-[560px]:text-[25px]">
            {greeting}, Have a nice day!
          </h2>
        </div>

        <div className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/10 px-4 py-2.5 text-white backdrop-blur-sm max-[560px]:mt-3 max-[560px]:w-fit">
          <Clock size={18} className="text-[#93c5fd]" />
          <span className="font-mono text-base font-semibold tracking-wider text-white">
            {formattedTime}
          </span>
        </div>
      </section>

      <div className="my-[35px] mb-[19px] grid grid-cols-3 gap-[15px] max-[800px]:gap-[9px] max-[560px]:mt-[25px] max-[560px]:grid-cols-1">
        <StatCard label="Total employees" value={records.length} detail="Across all stations" icon={Users} tone="red" />
        <StatCard label="Active employees" value={active} detail="Currently on duty" icon={ShieldCheck} tone="green" />
        <StatCard label="Inactive employees" value={records.length - active} detail="Leave or reassignment" icon={BriefcaseBusiness} tone="amber" />
      </div>

      <section className="mt-[35px]">
        <div className="mb-[15px] flex items-center justify-between max-[560px]:items-end">
          <div>
            <p className="mb-[7px] text-[10px] font-bold tracking-[1.2px] text-[#2563eb]">PERSONNEL OVERVIEW</p>
            <h3 className="mb-0 font-[Space_Grotesk] text-lg font-semibold leading-[1.3] text-[#10213f] max-[560px]:text-[15px]">Recently added employees</h3>
          </div>
          <Link to="/employees" className="flex items-center gap-[3px] text-xs font-semibold text-[#1d4ed8] hover:text-[#2563eb]">
            View directory <ChevronRight size={16} />
          </Link>
        </div>
        <EmployeeTable records={records.slice(0, 4)} />
      </section>
    </>
  )
}
