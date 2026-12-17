
export default function StatusBadge({ status }) {
  return <span className={`inline-flex items-center gap-1.5 text-[10px] font-semibold ${status === 'Active' ? 'text-[#2563eb]' : 'text-[#607898]'}`}><span className={`h-1.5 w-1.5 rounded-full bg-[#38bdf8] ${status === 'Active' ? '' : 'bg-[#8da4c0]'}`} />{status}</span>
}
