import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileSpreadsheet, UserPlus } from 'lucide-react'
import EmployeeTable from '../components/EmployeeTable'
import DeleteEmployeeDialog from '../components/DeleteEmployeeDialog'
import { listEmployees } from '../services/api'
import { exportEmployeeListExcel } from '../utils/excelExport'

const filterFields = [
  ['epf', 'EPF number'],
  ['name', 'Name'],
  ['designation', 'Designation'],
  ['nic', 'NIC number'],
  ['rank', 'Rank'],
  ['station', 'Station']
]

const emptyFilters = () => Object.fromEntries(filterFields.map(([key]) => [key, '']))

export default function EmployeeList({ records, onDelete }) {
  const [filters, setFilters] = useState(emptyFilters)
  const [statusFilter, setStatusFilter] = useState('All')
  const [filtered, setFiltered] = useState(records)
  const [filterError, setFilterError] = useState('')
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(() => {
      listEmployees({ ...filters, status: statusFilter }, { signal: controller.signal })
        .then((employees) => { setFiltered(employees); setFilterError('') })
        .catch((error) => {
          if (error.name !== 'AbortError') setFilterError(error.message)
        })
    }, 250)
    return () => { clearTimeout(timer); controller.abort() }
  }, [filters, statusFilter, records])

  const confirmDelete = () => { onDelete(selectedEmployee.epf); setSelectedEmployee(null) }
  return <><section className={"mb-[26px]"}><div className="mb-[7px] flex items-center justify-between gap-4"><p className={"mb-0 text-[10px] font-bold tracking-[1.2px] text-[#2563eb]"}>PERSONNEL OVERVIEW</p><div className="flex items-center gap-2.5"><button onClick={() => exportEmployeeListExcel(filtered, 'Fire_Rescue_Personnel_Directory')} className="inline-flex shrink-0 items-center gap-2 rounded-[5px] border border-[#dce5f1] bg-white px-3 py-[9px] text-[13px] font-semibold text-[#16a34a] shadow-sm transition hover:border-[#86efac] hover:bg-[#f0fdf4]" type="button" title="Export current list to Excel"><FileSpreadsheet size={16} />Export Excel</button><Link to="/employees/new" className="inline-flex shrink-0 items-center gap-2 rounded-[5px] bg-[#2563eb] px-3 py-[9px] text-[13px] font-semibold text-white hover:bg-[#1d4ed8]"><UserPlus size={16} />Add employee</Link></div></div><h2 className={"mb-2 font-[Space_Grotesk] text-[30px] font-semibold leading-[1.2] text-[#10213f] max-[560px]:text-[25px]"}>Employee directory</h2><p className={"mb-0 text-sm text-[#62738b]"}>Manage and review all Fire & Rescue personnel records.</p></section><section className={"rounded-md border border-[#dce5f1] border-t-[3px] border-t-[#dbeafe] bg-white pt-[18px] shadow-[0_8px_22px_rgba(25,61,101,.055)]"}><div className={"grid grid-cols-5 gap-[11px] px-[19px] pb-[17px] max-[760px]:grid-cols-2 max-[560px]:grid-cols-1"}>{filterFields.map(([key, label]) => <label className={"text-xs font-semibold text-[#68777c]"} key={key}>{label}<input className={"mt-[6px] block h-[38px] w-full rounded-[5px] border border-[#dce2e2] px-[10px] text-[13px] font-normal text-[#10213f] outline-none placeholder:text-[#91a2b8] focus:border-[#60a5fa] focus:shadow-[0_0_0_3px_#dbeafe]"} value={filters[key]} onChange={(event) => setFilters((current) => ({ ...current, [key]: event.target.value }))} placeholder={`Filter by ${label.toLowerCase()}`} /></label>)}<label className={"text-xs font-semibold text-[#68777c]"}>Employment status<select className={"mt-[6px] block h-[38px] w-full rounded-[5px] border border-[#dce2e2] bg-white px-[10px] text-[13px] font-normal text-[#10213f] outline-none focus:border-[#60a5fa] focus:shadow-[0_0_0_3px_#dbeafe]"} value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="All">All statuses</option><option value="Active">Active</option><option value="Inactive">Inactive</option></select></label><div className={"flex items-end"}><button className={"h-[38px] cursor-pointer rounded-[5px] border border-[#dce2e2] bg-white px-3 text-[13px] font-semibold text-[#385878] hover:bg-[#eff6ff]"} type="button" onClick={() => { setFilters(emptyFilters()); setStatusFilter('All') }}>Clear filters</button></div></div>{filterError && <p role="alert" className="mx-[19px] mb-3 text-sm text-[#a83e35]">{filterError}</p>}<div className={"flex justify-between border-y border-[#dce5f1] bg-[#fafbfb] px-[19px] py-[11px] text-[11px] text-[#7488a2]"}><span>Showing <strong className={"text-[#10213f]"}>{filtered.length}</strong> of {records.length} employees</span><span className={"text-[#2563eb]"}><span className={"mr-[7px] inline-block h-[7px] w-[7px] rounded-full bg-[#38bdf8] shadow-[0_0_0_3px_#174578]"} />Live records</span></div><EmployeeTable records={filtered} onDelete={setSelectedEmployee} /></section><DeleteEmployeeDialog employee={selectedEmployee} onCancel={() => setSelectedEmployee(null)} onConfirm={confirmDelete} /></>
}
