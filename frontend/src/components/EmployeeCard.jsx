import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import StatusBadge from './StatusBadge'

export default function EmployeeCard({ employee }) {
  const initials = employee.name.split(' ').map((part) => part[0]).join('')
  return <Link className={"mt-[29px] block max-w-[720px] rounded-md border border-[#dce5f1] border-t-[3px] border-t-[#38bdf8] bg-white px-[27px] py-6 shadow-[0_8px_22px_rgba(25,61,101,.055)] max-[560px]:px-[15px] max-[560px]:py-[19px]"} to={`/employees/${employee.epf}`}>
    <div className={"flex items-center justify-start gap-[13px]"}>
      <div className={"grid h-[54px] w-[54px] shrink-0 place-items-center rounded-full bg-[#dbeafe] text-base font-bold text-[#1d4ed8]"}>{initials}</div>
      <div><p className={"mb-[7px] text-[10px] font-bold tracking-[1.2px] text-[#2563eb]"}>MATCHING RECORD</p><h3 className={"mb-[5px] font-[Space_Grotesk] text-lg font-semibold leading-[1.3] text-[#10213f] mb-[5px] text-[19px]"}>{employee.name}</h3><span className={"font-[Space_Grotesk] text-[11px] tracking-[.2px] text-[#7a8da6]"}>{employee.epf}</span></div>
      <StatusBadge status={employee.status} /></div>
    <div className={"my-[24px] grid grid-cols-4 gap-5 border-t border-[#dce5f1] pt-5 max-[800px]:grid-cols-2 max-[560px]:gap-[15px]"}>{[['Designation', employee.designation], ['Department', employee.department], ['Station', employee.station], ['Contact number', employee.contact]].map(([label, value]) => <div key={label}><span className={"mb-1.5 block text-[10px] text-[#7488a2]"}>{label}</span><strong className={"block text-[13px] text-[#10213f]"}>{value}</strong></div>)}
    </div>
    <span className={"inline-flex cursor-pointer items-center justify-center gap-2 rounded-[5px] border-0 bg-[#2563eb] px-4 py-[11px] text-[13px] font-semibold text-white shadow-[0_2px_0_#1d4ed8] hover:bg-[#1d4ed8]"}>View full profile <ChevronRight size={17} /></span></Link>
}
