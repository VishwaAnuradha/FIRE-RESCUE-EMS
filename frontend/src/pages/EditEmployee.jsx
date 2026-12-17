import { useNavigate, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import EmployeeForm from '../components/EmployeeForm'

import { getEmployee } from '../services/api'

export default function EditEmployee({ records, onSave }) {
  const { epf } = useParams()
  const navigate = useNavigate()
  const [employee, setEmployee] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    setEmployee(null)
    setError('')
    getEmployee(epf).then(setEmployee).catch((requestError) => setError(requestError.message))
  }, [epf])

  const listedEmployee = records.find((item) => item.epf === epf)
  return <><section className={"mb-[26px]"}><p className={"mb-[7px] text-[10px] font-bold tracking-[1.2px] text-[#2563eb]"}>PERSONNEL RECORDS</p><h2 className={"mb-2 font-[Space_Grotesk] text-[30px] font-semibold leading-[1.2] text-[#10213f] max-[560px]:text-[25px]"}>Edit employee</h2><p className={"mb-0 text-sm text-[#62738b]"}>Update the personnel record for {employee?.name || listedEmployee?.name}.</p></section>
    {error ? <div role="alert" className="rounded border border-[#f4c9c5] bg-[#fcebea] px-3 py-2 text-sm text-[#a83e35]">{error}</div> : employee ? <section className={"max-w-[900px] rounded-md border border-[#dce5f1] border-t-[3px] border-t-[#dbeafe] bg-white p-[27px] shadow-[0_8px_22px_rgba(25,61,101,.055)] max-[560px]:px-[15px] max-[560px]:py-[19px]"}><EmployeeForm key={employee.epf} initial={employee} onSave={async (updated) => { const saved = await onSave(epf, updated); navigate(`/employees/${saved.epf}`) }} /></section> : <p>Loading employee record...</p>}</>
}
