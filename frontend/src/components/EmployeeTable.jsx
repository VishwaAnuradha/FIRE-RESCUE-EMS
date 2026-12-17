import { ChevronRight, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import StatusBadge from './StatusBadge'
import EmptyState from './EmptyState'

export default function EmployeeTable({ records, onDelete }) {
  
  const navigate = useNavigate()

  return <div className={"overflow-x-auto"}>
    <table className={"w-full border-collapse text-left text-[13px]"}>

      <thead>

        <tr>

          <th className={"whitespace-nowrap border-b border-[#dce5f1] bg-[#fafbfb] px-[15px] py-3 text-[10px] font-bold uppercase tracking-[.7px] text-[#97a2a5]"}>Employee</th>

          <th className={"whitespace-nowrap border-b border-[#dce5f1] bg-[#fafbfb] px-[15px] py-3 text-[10px] font-bold uppercase tracking-[.7px] text-[#97a2a5]"}>EPF number</th>

          <th className={"whitespace-nowrap border-b border-[#dce5f1] bg-[#fafbfb] px-[15px] py-3 text-[10px] font-bold uppercase tracking-[.7px] text-[#97a2a5]"}>Designation</th>

          <th className={"whitespace-nowrap border-b border-[#dce5f1] bg-[#fafbfb] px-[15px] py-3 text-[10px] font-bold uppercase tracking-[.7px] text-[#97a2a5]"}>Station</th>

          <th className={"whitespace-nowrap border-b border-[#dce5f1] bg-[#fafbfb] px-[15px] py-3 text-[10px] font-bold uppercase tracking-[.7px] text-[#97a2a5]"}>Status</th>

          <th className={"whitespace-nowrap border-b border-[#dce5f1] bg-[#fafbfb] px-[15px] py-3 text-[10px] font-bold uppercase tracking-[.7px] text-[#97a2a5]"} />

          </tr>

    </thead>

      <tbody>

        {records.map((employee) =>

        <tr className={"cursor-pointer hover:bg-[#eff6ff]"} key={employee.id} onClick={() => navigate(`/employees/${employee.epf}`)}><td className={"whitespace-nowrap border-b border-[#eef1f1] px-[15px] py-[13px] text-[#526981] last:border-b-0 max-[560px]:px-[10px]"}>
          <div className={"flex items-center gap-[10px]"}>

            <div className={"grid h-[29px] w-[29px] shrink-0 place-items-center rounded-full bg-[#dbeafe] text-[9px] font-bold text-[#1d4ed8]"}>{employee.name.split(' ').map((part) => part[0]).join('')}

            </div>
            <div><strong className={"block text-[13px] text-[#10213f]"}>{employee.name}</strong><span className={"mt-0.5 block text-[10px] text-[#7a8da6]"}>{employee.contact}</span>
            
            </div></div>

          </td>

          <td className={"whitespace-nowrap border-b border-[#eef1f1] px-[15px] py-[13px] text-[#526981] last:border-b-0 max-[560px]:px-[10px] font-[Space_Grotesk] text-[11px] tracking-[.2px] text-[#385878]"}>{employee.epf}</td>
          <td className={"whitespace-nowrap border-b border-[#eef1f1] px-[15px] py-[13px] text-[#526981] last:border-b-0 max-[560px]:px-[10px]"}>{employee.designation}</td>
          <td className={"whitespace-nowrap border-b border-[#eef1f1] px-[15px] py-[13px] text-[#526981] last:border-b-0 max-[560px]:px-[10px]"}>{employee.station.replace(' Station', '')}</td>
          <td className={"whitespace-nowrap border-b border-[#eef1f1] px-[15px] py-[13px] text-[#526981] last:border-b-0 max-[560px]:px-[10px]"}><StatusBadge status={employee.status} /></td>
          <td className={"whitespace-nowrap border-b border-[#eef1f1] px-[15px] py-[13px] text-[#526981] last:border-b-0 max-[560px]:px-[10px] flex items-center gap-2"}><button className={"relative cursor-pointer border-0 bg-transparent p-[7px] text-[#607898] p-1.5 text-[#b42318] hover:bg-[#fff1f0] hover:text-[#8f1d18]"} type="button" aria-label={`Delete ${employee.name}`} title="Delete employee" onClick={(event) => { event.stopPropagation(); onDelete(employee) }}><Trash2 size={16} /></button><ChevronRight size={17} className={"text-[#7a91ad]"} /></td>
          </tr>)}

          </tbody>

          </table>

    {!records.length && <EmptyState />}
  </div>
}
