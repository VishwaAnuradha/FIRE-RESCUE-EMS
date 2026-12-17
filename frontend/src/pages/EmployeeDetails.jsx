import { ArrowLeft, ChevronDown, Download, FileSpreadsheet, Pencil, Trash2, UserRound } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import DeleteEmployeeDialog from '../components/DeleteEmployeeDialog'
import StatusBadge from '../components/StatusBadge'
import { getEmployee } from '../services/api'
import { exportSingleEmployeeExcel } from '../utils/excelExport'

export default function EmployeeDetails({ onDelete }) {
  const { epf } = useParams(); const navigate = useNavigate()
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  const [employee, setEmployee] = useState(null)
  const [error, setError] = useState('')
  const [exportOpen, setExportOpen] = useState(false)
  const exportDropdownRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (exportDropdownRef.current && !exportDropdownRef.current.contains(event.target)) {
        setExportOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])
  useEffect(() => {
    setEmployee(null)
    setError('')
    getEmployee(epf).then(setEmployee).catch((requestError) => setError(requestError.message))
  }, [epf])
  if (error) return <div role="alert" className="rounded border border-[#f4c9c5] bg-[#fcebea] px-3 py-2 text-sm text-[#a83e35]">{error}</div>
  if (!employee) return <p>Loading employee record...</p>
  const profile = { epf: employee.epf, nameWithInitial: employee.name, fullName: employee.name, designation: employee.designation, dateOfBirth: employee.dob, address: employee.address, mobileNumber: employee.contact, nicNumber: employee.nic, dateOfAppointment: employee.joined, ...employee.personalDetails }
  const initials = (profile.fullName || profile.nameWithInitial).split(' ').map((part) => part[0]).join('')
  const emergencyContacts = employee.emergencyContacts?.length
    ? employee.emergencyContacts
    : profile.emergencyContactName || profile.emergencyContactNumber
      ? [{ fullName: profile.emergencyContactName, relationship: '', phoneNumber: profile.emergencyContactNumber }]
      : []
  const familyMembers = employee.familyMembers || []
  const promotions = employee.promotions || {}
  const vehicles = employee.vehicleAccess || {}
  const training = employee.training || { local: {}, overseas: {} }
  const personalDetails = [['EPF number', profile.epf], ['Name with Initial', profile.nameWithInitial], ['Name in full', profile.fullName], ['Designation', profile.designation], ['Date of birth', profile.dateOfBirth], ['Address', profile.address], ['Blood group', profile.bloodGroup], ['Landline number', profile.landlineNumber], ['Mobile number', profile.mobileNumber], ['NIC number', profile.nicNumber], ['BIA pass number', profile.biaPassNumber], ['CIAR pass number', profile.ciarPassNumber], ['MRIA pass number', profile.mriaPassNumber], ['Driving licence number', profile.drivingLicenceNumber], ['Airside driving permit number', profile.airsideDrivingPermitNumber], ['Medical number', profile.medicalNumber], ['Bus pass number', profile.busPassNumber], ['Bus number', profile.busNumber], ['Travel from', profile.travelFrom], ['Rank', profile.rank], ['Date of appointment', profile.dateOfAppointment], ['Date of retirement', profile.dateOfRetirement], ['Department', employee.department], ['Station', employee.station], ['Employment status', employee.status]]
  const promotionLabels = [['ffToGr1', 'FF to GR 1'], ['gr1ToFsl', 'GR 1 to FSL'], ['fslToAfo', 'FSL to AFO'], ['afoToSafo', 'AFO to SAFO'], ['safoToCfo', 'SAFO to CFO']]
  const vehicleLabels = [['hv', 'H.V'], ['lv', 'L.V'], ['ambulance', 'Ambulance'], ['crash11', 'Crash 11'], ['crash12', 'Crash 12'], ['crash14', 'Crash 14'], ['crash15', 'Crash 15'], ['crash16', 'Crash 16'], ['crash17', 'Crash 17'], ['crash18', 'Crash 18'], ['crash19', 'Crash 19'], ['crash20', 'Crash 20'], ['crash21', 'Crash 21'], ['crash52', 'Crash 52'], ['crash53', 'Crash 53'], ['equipment', 'Equipment']]
  const localLabels = [['itc', 'ITC'], ['pti', 'PTI'], ['di', 'DI'], ['coxWain', 'Cox Wain'], ['trainingTechniqueCourse', 'Training Technique Course'], ['trainingCourseDevelopment', 'Training Course Development'], ['advanceFf', 'Advance FF'], ['trainingMethodologyWorkshop', 'Training Methodology Workshop']]
  const overseasLabels = [['juniorFireOfficer', 'Junior Fire Officer'], ['seniorFireOfficer', 'Senior Fire Officer'], ['firePreventionCourse', 'Fire Prevention Course'], ['jaica', 'JAICA'], ['factoryAcceptanceTestRiv', 'Factory Acceptance Test RIV'], ['fireInvestigation', 'Fire Investigation'], ['dangerousGoodsInspector', 'Dangerous Goods Inspector'], ['fireSafetyManagement', 'Fire Safety Management'], ['fireFlammabilityAndExpulsion', 'Fire Flammability and Expulsion'], ['emergencyManagement', 'Emergency Management'], ['fighterAcAndHelicopterFf', 'Fighter AC and Helicopter FF']]
  const markLabels = [['itc', 'ITC'], ['pti', 'PTI'], ['di', 'DI'], ['coxWain', 'Cox Wain'], ['juniorOfficerForeignCourse', 'Junior Officer Foreign Course'], ['seniorOfficerForeignCourse', 'Senior Officer Foreign Course']]
  const displayDate = (value) => value || 'Not recorded'
  const exportPdf = async () => {
    const { jsPDF } = await import('jspdf')
    const document = new jsPDF({ format: 'a4', unit: 'mm' })
    const pageWidth = document.internal.pageSize.getWidth()
    const pageHeight = document.internal.pageSize.getHeight()
    const margin = 16
    const contentWidth = pageWidth - margin * 2
    let y = 19

    const addPageIfNeeded = (height) => {
      if (y + height > pageHeight - margin) {
        document.addPage()
        y = 19
      }
    }

    const addSection = (title, rows) => {
      addPageIfNeeded(14)
      document.setFont('helvetica', 'bold')
      document.setFontSize(12)
      document.setTextColor(29, 78, 216)
      document.text(title, margin, y)
      y += 4
      document.setDrawColor(220, 229, 241)
      document.line(margin, y, pageWidth - margin, y)
      y += 5

      rows.forEach(([label, value]) => {
        addPageIfNeeded(10)
        document.setFont('helvetica', 'bold')
        document.setFontSize(8)
        document.setTextColor(98, 115, 139)
        document.text(label, margin, y)
        y += 4

        document.setFont('helvetica', 'normal')
        document.setFontSize(9)
        document.setTextColor(16, 33, 63)
        document.splitTextToSize(String(value === '' || value == null ? 'Not recorded' : value), contentWidth).forEach((line) => {
          addPageIfNeeded(5)
          document.text(line, margin, y)
          y += 4
        })
        y += 2
      })
      y += 3
    }

    document.setFont('helvetica', 'bold')
    document.setFontSize(18)
    document.setTextColor(16, 33, 63)
    document.text('Employee Personnel Record', margin, y)
    y += 7
    document.setFont('helvetica', 'normal')
    document.setFontSize(10)
    document.setTextColor(98, 115, 139)
    document.text(`${profile.fullName} · ${profile.epf}`, margin, y)
    y += 9

    addSection('Personal and employment details', personalDetails)
    addSection('Family members', familyMembers.length
      ? familyMembers.flatMap((member, index) => [
          [`Family member ${index + 1}`, `${member.fullName || 'Name not recorded'}${member.relationship ? ` (${member.relationship})` : ''}`],
          ...[['Date of birth', member.dateOfBirth], ['Occupation', member.occupation], ['Dependent', member.dependent], ['Same address', member.sameAddress], ['Phone number', member.phoneNumber]]
        ])
      : [['Family members', 'No family background details recorded.']])
    addSection('Emergency contacts', emergencyContacts.length
      ? emergencyContacts.flatMap((contact, index) => [
          [`${index === 0 ? 'Primary' : `Additional ${index}`} contact`, contact.fullName],
          ...[['Relationship', contact.relationship], ['Primary phone number', contact.phoneNumber], ['Alternate phone number', contact.alternatePhoneNumber], ['Address', contact.address]]
        ])
      : [['Emergency contacts', 'No emergency contacts recorded.']])
    addSection('Career progression', promotionLabels.flatMap(([key, label]) => [
      [`${label} - exam date`, displayDate(promotions[key]?.examDate)],
      [`${label} - interview date`, displayDate(promotions[key]?.interviewDate)],
      [`${label} - promotion date`, displayDate(promotions[key]?.promotionDate)]
    ]))
    addSection('Authorized vehicles and equipment', vehicleLabels.map(([key, label]) => [label, vehicles[key] ? 'Yes' : 'No']))
    addSection('Local training', localLabels.map(([key, label]) => [label, displayDate(training.local?.[key])]))
    addSection('Overseas training', overseasLabels.map(([key, label]) => [label, displayDate(training.overseas?.[key])]))
    addSection('Course marks', [
      ...markLabels.map(([key, label]) => [label, employee.courseMarks?.[key] === '' || employee.courseMarks?.[key] === undefined ? 'Not recorded' : employee.courseMarks[key]]),
      ['Other course', employee.courseMarks?.otherCourse || 'Not recorded']
    ])

    for (let page = 1; page <= document.internal.getNumberOfPages(); page += 1) {
      document.setPage(page)
      document.setFont('helvetica', 'normal')
      document.setFontSize(8)
      document.setTextColor(116, 136, 162)
      document.text(`Page ${page} of ${document.internal.getNumberOfPages()}`, pageWidth - margin, pageHeight - 8, { align: 'right' })
    }

    document.save(`employee-${employee.epf}.pdf`)
  }

  const exportExcel = () => {
    exportSingleEmployeeExcel({
      employee,
      profile,
      personalDetails,
      familyMembers,
      emergencyContacts,
      promotionLabels,
      promotions,
      vehicleLabels,
      vehicles,
      localLabels,
      overseasLabels,
      markLabels,
      training,
      displayDate
    })
  }

  return <><button className={"mb-6 flex cursor-pointer items-center gap-[7px] border-0 bg-transparent p-0 text-xs text-[#607898] hover:text-[#2563eb]"} onClick={() => navigate(-1)}><ArrowLeft size={17} />Back to directory</button><section className={"mb-7 flex items-start justify-start gap-[15px] max-[560px]:flex-wrap"}><div className={"grid h-[54px] w-[54px] shrink-0 place-items-center rounded-full bg-[#dbeafe] text-base font-bold text-[#1d4ed8]"}>{initials}</div><div><p className={"mb-[7px] text-[10px] font-bold tracking-[1.2px] text-[#2563eb]"}>PERSONNEL PROFILE</p><h2 className={"mb-2 font-[Space_Grotesk] text-[30px] font-semibold leading-[1.2] text-[#10213f] max-[560px]:text-[25px]"}>{profile.fullName}</h2><p className={"font-[Space_Grotesk] text-[11px] tracking-[.2px] text-[#385878]"}>{profile.epf} · Appointed {profile.dateOfAppointment || 'Not recorded'}</p></div><div className={"ml-auto flex items-center gap-[10px] max-[560px]:mt-[10px] max-[560px]:ml-0 max-[560px]:w-full max-[560px]:justify-between"}><div className="relative" ref={exportDropdownRef}><button className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-[5px] border-0 bg-[#2563eb] px-4 py-[11px] text-[13px] font-semibold text-white shadow-[0_2px_0_#1d4ed8] transition hover:bg-[#1d4ed8]" type="button" onClick={() => setExportOpen((prev) => !prev)} aria-expanded={exportOpen} aria-haspopup="true"><Download size={16} /><span>Download</span><ChevronDown size={14} className={`transition-transform duration-200 ${exportOpen ? 'rotate-180' : ''}`} /></button>{exportOpen && (<div className="absolute right-0 top-full z-30 mt-1.5 w-52 overflow-hidden rounded-lg border border-[#dce5f1] bg-white p-1.5 shadow-[0_12px_30px_rgba(16,33,63,.15)]"><button type="button" onClick={() => { setExportOpen(false); exportPdf() }} className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-[13px] font-medium text-[#10213f] transition hover:bg-[#eff6ff] hover:text-[#1d4ed8]"><div className="grid h-7 w-7 shrink-0 place-items-center rounded bg-blue-100 text-[#2563eb]"><Download size={14} /></div><div><span className="block font-semibold leading-tight">Export PDF</span><span className="block text-[10px] text-[#7488a2]">Printable document (.pdf)</span></div></button><button type="button" onClick={() => { setExportOpen(false); exportExcel() }} className="mt-1 flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-[13px] font-medium text-[#10213f] transition hover:bg-[#f0fdf4] hover:text-[#15803d]"><div className="grid h-7 w-7 shrink-0 place-items-center rounded bg-emerald-100 text-[#16a34a]"><FileSpreadsheet size={14} /></div><div><span className="block font-semibold leading-tight">Export Excel</span><span className="block text-[10px] text-[#7488a2]">Spreadsheet data (.xls)</span></div></button></div>)}</div><Link className={"inline-flex cursor-pointer items-center justify-center gap-2 rounded-[5px] border border-[#dce5f1] bg-white px-4 py-[11px] text-[13px] font-semibold text-[#365879] hover:border-[#93c5fd] hover:bg-[#eff6ff] hover:text-[#1d4ed8]"} to={`/employees/${employee.epf}/edit`}><Pencil size={16} />Edit record</Link><button className={"inline-flex cursor-pointer items-center justify-center gap-[7px] rounded-[5px] border border-[#f2b8b5] bg-white px-[14px] py-[10px] text-xs font-semibold text-[#b42318] hover:border-[#e58c87] hover:bg-[#fff1f0] hover:text-[#8f1d18]"} type="button" onClick={() => setSelectedEmployee(employee)}><Trash2 size={16} />Delete employee</button></div></section>
    <section className={"max-w-[900px] rounded-md border border-[#dce5f1] border-t-[3px] border-t-[#dbeafe] bg-white px-[27px] py-6 shadow-[0_8px_22px_rgba(25,61,101,.055)] max-[560px]:px-[15px] max-[560px]:py-[19px] mb-5"}><div className={"flex items-center justify-between border-b border-[#dce5f1] pb-[18px] text-[#8a999d]"}><div><p className={"mb-[7px] text-[10px] font-bold tracking-[1.2px] text-[#2563eb]"}>EMPLOYEE INFORMATION</p><h3 className={"mb-0 font-[Space_Grotesk] text-lg font-semibold text-[#10213f]"}>Personal and employment details</h3></div><UserRound size={22} /></div><div className={"grid grid-cols-3 gap-x-10 gap-y-[25px] pt-6 max-[560px]:grid-cols-2 max-[560px]:gap-x-[13px] max-[560px]:gap-y-5"}>{personalDetails.map(([label, value]) => <div className={"block"} key={label}><span className={"mb-1.5 block text-[10px] text-[#7488a2]"}>{label}</span><strong className={"block text-[13px] font-semibold text-[#10213f]"}>{label === 'Employment status' ? <StatusBadge status={value} /> : value || 'Not recorded'}</strong></div>)}</div></section>
    <section className={"max-w-[900px] rounded-md border border-[#dce5f1] border-t-[3px] border-t-[#dbeafe] bg-white px-[27px] py-6 shadow-[0_8px_22px_rgba(25,61,101,.055)] max-[560px]:px-[15px] max-[560px]:py-[19px] mb-5"}><div className={"flex items-center justify-between border-b border-[#dce5f1] pb-[18px] text-[#8a999d]"}><div><p className={"mb-[7px] text-[10px] font-bold tracking-[1.2px] text-[#2563eb]"}>FAMILY BACKGROUND</p><h3 className={"mb-0 font-[Space_Grotesk] text-lg font-semibold text-[#10213f]"}>Family members</h3></div></div>{familyMembers.length ? <div className={"mt-5"}>{familyMembers.map((member, index) => <div className={"mb-4 rounded border border-[#e3edf8] p-4 last:mb-0"} key={`family-${index}`}><h4 className={"mb-4 text-[13px] font-semibold text-[#365879]"}>{member.fullName || 'Name not recorded'}{member.relationship ? ` · ${member.relationship}` : ''}</h4><div className={"grid grid-cols-3 gap-x-10 gap-y-[25px] pt-6 max-[560px]:grid-cols-2 max-[560px]:gap-x-[13px] max-[560px]:gap-y-5"}>{[['Date of birth', member.dateOfBirth], ['Occupation', member.occupation], ['Dependent', member.dependent], ['Same address', member.sameAddress], ['Phone number', member.phoneNumber]].map(([label, value]) => <div key={label}><span className={"mb-1.5 block text-[10px] text-[#7488a2]"}>{label}</span><strong className={"block text-[13px] font-semibold text-[#10213f]"}>{value || 'Not recorded'}</strong></div>)}</div></div>)}</div> : <p className={"-mt-2 mb-[18px] text-xs text-[#62738b]"}>No family background details recorded.</p>}</section>
    <section className={"max-w-[900px] rounded-md border border-[#dce5f1] border-t-[3px] border-t-[#dbeafe] bg-white px-[27px] py-6 shadow-[0_8px_22px_rgba(25,61,101,.055)] max-[560px]:px-[15px] max-[560px]:py-[19px] mb-5"}><div className={"flex items-center justify-between border-b border-[#dce5f1] pb-[18px] text-[#8a999d]"}><div><p className={"mb-[7px] text-[10px] font-bold tracking-[1.2px] text-[#2563eb]"}>EMERGENCY CONTACTS</p><h3 className={"mb-0 font-[Space_Grotesk] text-lg font-semibold text-[#10213f]"}>People to contact in an emergency</h3></div></div>{emergencyContacts.length ? <div className={"mt-5"}>{emergencyContacts.map((contact, index) => <div className={"mb-4 rounded border border-[#e3edf8] p-4 last:mb-0"} key={`emergency-${index}`}><h4 className={"mb-4 text-[13px] font-semibold text-[#365879]"}>{index === 0 ? 'Primary contact' : `Additional contact ${index}`}: {contact.fullName || 'Name not recorded'}</h4><div className={"grid grid-cols-3 gap-x-10 gap-y-[25px] pt-6 max-[560px]:grid-cols-2 max-[560px]:gap-x-[13px] max-[560px]:gap-y-5"}>{[['Relationship', contact.relationship], ['Primary phone number', contact.phoneNumber], ['Alternate phone number', contact.alternatePhoneNumber], ['Address', contact.address]].map(([label, value]) => <div key={label}><span className={"mb-1.5 block text-[10px] text-[#7488a2]"}>{label}</span><strong className={"block text-[13px] font-semibold text-[#10213f]"}>{value || 'Not recorded'}</strong></div>)}</div></div>)}</div> : <p className={"-mt-2 mb-[18px] text-xs text-[#62738b]"}>No emergency contacts recorded.</p>}</section>
    <section className={"max-w-[900px] rounded-md border border-[#dce5f1] border-t-[3px] border-t-[#dbeafe] bg-white px-[27px] py-6 shadow-[0_8px_22px_rgba(25,61,101,.055)] max-[560px]:px-[15px] max-[560px]:py-[19px] mb-5"}><div className={"flex items-center justify-between border-b border-[#dce5f1] pb-[18px] text-[#8a999d]"}><div><p className={"mb-[7px] text-[10px] font-bold tracking-[1.2px] text-[#2563eb]"}>PROMOTION HISTORY</p><h3 className={"mb-0 font-[Space_Grotesk] text-lg font-semibold text-[#10213f]"}>Career progression</h3></div></div><div className={"grid grid-cols-3 gap-x-10 gap-y-[25px] pt-6 max-[560px]:grid-cols-2 max-[560px]:gap-x-[13px] max-[560px]:gap-y-5 grid-cols-2 max-[560px]:grid-cols-1"}>{promotionLabels.map(([key, label]) => <div key={key}><span className={"mb-1.5 block text-[10px] text-[#7488a2]"}>{label}</span><strong className={"block text-[13px] font-semibold text-[#10213f]"}>Exam: {displayDate(promotions[key]?.examDate)}</strong><strong className={"block text-[13px] font-semibold text-[#10213f]"}>Interview: {displayDate(promotions[key]?.interviewDate)}</strong><strong className={"block text-[13px] font-semibold text-[#10213f]"}>Promotion: {displayDate(promotions[key]?.promotionDate)}</strong></div>)}</div></section>
    <section className={"max-w-[900px] rounded-md border border-[#dce5f1] border-t-[3px] border-t-[#dbeafe] bg-white px-[27px] py-6 shadow-[0_8px_22px_rgba(25,61,101,.055)] max-[560px]:px-[15px] max-[560px]:py-[19px] mb-5"}><div className={"flex items-center justify-between border-b border-[#dce5f1] pb-[18px] text-[#8a999d]"}><div><p className={"mb-[7px] text-[10px] font-bold tracking-[1.2px] text-[#2563eb]"}>VEHICLE ACCESS</p><h3 className={"mb-0 font-[Space_Grotesk] text-lg font-semibold text-[#10213f]"}>Authorized vehicles and equipment</h3></div></div><div className={"grid grid-cols-4 gap-[11px] pt-6 max-[560px]:grid-cols-2"}>{vehicleLabels.map(([key, label]) => <div className={"rounded border border-[#e3edf8] p-3"} key={key}><span className={"mb-[5px] block text-[11px] text-[#7488a2]"}>{label}</span><strong className={`block text-xs ${vehicles[key] ? 'text-[#16805b]' : 'text-[#7488a2]'}`}>{vehicles[key] ? 'Yes' : 'No'}</strong></div>)}</div></section>
    <section className={"max-w-[900px] rounded-md border border-[#dce5f1] border-t-[3px] border-t-[#dbeafe] bg-white px-[27px] py-6 shadow-[0_8px_22px_rgba(25,61,101,.055)] max-[560px]:px-[15px] max-[560px]:py-[19px] mb-5"}><div className={"flex items-center justify-between border-b border-[#dce5f1] pb-[18px] text-[#8a999d]"}><div><p className={"mb-[7px] text-[10px] font-bold tracking-[1.2px] text-[#2563eb]"}>TRAINING RECORD</p><h3 className={"mb-0 font-[Space_Grotesk] text-lg font-semibold text-[#10213f]"}>Local and overseas training</h3></div></div><h4 className={"mt-[25px] mb-0 border-t border-[#dce5f1] pt-[22px]"}>Local training</h4><div className={"grid grid-cols-3 gap-x-10 gap-y-[25px] pt-6 max-[560px]:grid-cols-2 max-[560px]:gap-x-[13px] max-[560px]:gap-y-5"}>{localLabels.map(([key, label]) => <div key={key}><span className={"mb-1.5 block text-[10px] text-[#7488a2]"}>{label}</span><strong className={"block text-[13px] font-semibold text-[#10213f]"}>{displayDate(training.local?.[key])}</strong></div>)}</div><h4 className={"mt-[25px] mb-0 border-t border-[#dce5f1] pt-[22px]"}>Overseas training</h4><div className={"grid grid-cols-3 gap-x-10 gap-y-[25px] pt-6 max-[560px]:grid-cols-2 max-[560px]:gap-x-[13px] max-[560px]:gap-y-5"}>{overseasLabels.map(([key, label]) => <div key={key}><span className={"mb-1.5 block text-[10px] text-[#7488a2]"}>{label}</span><strong className={"block text-[13px] font-semibold text-[#10213f]"}>{displayDate(training.overseas?.[key])}</strong></div>)}</div><h4 className={"mt-[25px] mb-0 border-t border-[#dce5f1] pt-[22px]"}>Course marks</h4><div className={"grid grid-cols-3 gap-x-10 gap-y-[25px] pt-6 max-[560px]:grid-cols-2 max-[560px]:gap-x-[13px] max-[560px]:gap-y-5"}>{markLabels.map(([key, label]) => <div key={key}><span className={"mb-1.5 block text-[10px] text-[#7488a2]"}>{label}</span><strong className={"block text-[13px] font-semibold text-[#10213f]"}>{employee.courseMarks?.[key] === '' || employee.courseMarks?.[key] === undefined ? 'Not recorded' : employee.courseMarks[key]}</strong></div>)}<div><span className={"mb-1.5 block text-[10px] text-[#7488a2]"}>Other course</span><strong className={"block text-[13px] font-semibold text-[#10213f]"}>{employee.courseMarks?.otherCourse || 'Not recorded'}</strong></div></div></section><DeleteEmployeeDialog employee={selectedEmployee} onCancel={() => setSelectedEmployee(null)} onConfirm={() => { onDelete(selectedEmployee.epf); setSelectedEmployee(null); navigate('/employees') }} /></>
}
