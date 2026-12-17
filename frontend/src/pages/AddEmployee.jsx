import { useNavigate } from 'react-router-dom'
import EmployeeForm from '../components/EmployeeForm'

export default function AddEmployee({ onSave }) {
  const navigate = useNavigate()

  return <>
    <section className="mb-[26px]">
      <p className="mb-[7px] text-[10px] font-bold tracking-[1.2px] text-[#2563eb]">PERSONNEL RECORDS</p>
      <h2 className="mb-2 font-[Space_Grotesk] text-[30px] font-semibold leading-[1.2] text-[#10213f] max-[560px]:text-[25px]">Add employee</h2>
      <p className="mb-0 text-sm text-[#62738b]">Create a new Fire & Rescue personnel record.</p>
    </section>
    <section className="max-w-[900px] rounded-md border border-[#dce5f1] border-t-[3px] border-t-[#dbeafe] bg-white p-[27px] shadow-[0_8px_22px_rgba(25,61,101,.055)] max-[560px]:px-[15px] max-[560px]:py-[19px]">
      <EmployeeForm onSave={async (employee) => {
        const saved = await onSave(employee)
        navigate(`/employees/${saved.epf}`)
      }} />
    </section>
  </>
}
