import { AlertTriangle, X } from 'lucide-react'

export default function DeleteEmployeeDialog({ employee, onCancel, onConfirm }) {
  if (!employee) return null

  return <div className={"fixed inset-0 z-20 grid place-items-center bg-[rgba(11,31,58,.52)] p-5"} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel() }}>
    <section className={"relative w-full max-w-[430px] rounded-lg border border-[#dce5f1] bg-white p-7 shadow-[0_22px_60px_rgba(11,31,58,.2)]"} role="alertdialog" aria-modal="true" aria-labelledby="delete-dialog-title" aria-describedby="delete-dialog-description">
      <button className={"absolute top-3 right-3 cursor-pointer border-0 bg-transparent p-1.5 text-[#7186a1]"} type="button" onClick={onCancel} aria-label="Close delete confirmation"><X size={18} /></button>
      <div className={"mb-[15px] grid h-[43px] w-[43px] place-items-center rounded-full bg-[#fff1f0] text-[#b42318]"}><AlertTriangle size={22} /></div>
      <h3 className={"mb-[9px] font-[Space_Grotesk] text-lg font-semibold leading-[1.3] text-[#10213f]"} id="delete-dialog-title">Delete employee record?</h3>
      <p className={"mb-6 text-[13px] text-[#62738b]"} id="delete-dialog-description">You are about to delete <strong className={"text-[#10213f]"}>{employee.name}</strong> ({employee.epf}). This action cannot be undone.</p>
      <div className={"flex justify-end gap-[9px]"}><button className={"inline-flex cursor-pointer items-center justify-center gap-2 rounded-[5px] border border-[#dce5f1] bg-white px-4 py-[11px] text-[13px] font-semibold text-[#365879] hover:border-[#93c5fd] hover:bg-[#eff6ff] hover:text-[#1d4ed8]"} type="button" onClick={onCancel}>Cancel</button><button className={"inline-flex cursor-pointer items-center justify-center gap-[7px] rounded-[5px] border border-[#f2b8b5] bg-white px-[14px] py-[10px] text-xs font-semibold text-[#b42318] hover:border-[#e58c87] hover:bg-[#fff1f0] hover:text-[#8f1d18]"} type="button" onClick={onConfirm}>Delete employee</button></div>
    </section>
  </div>
}
