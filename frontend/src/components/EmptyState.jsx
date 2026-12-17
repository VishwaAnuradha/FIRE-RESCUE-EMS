import { Search } from 'lucide-react'

export default function EmptyState({ title = 'No employees found', 
  message = 'Try adjusting your search or filters.' }) {
  
  return <div className={"flex flex-col items-center gap-2 p-8 text-center text-sm text-[#7488a2]"}><Search size={25} /><strong className={"text-sm font-semibold text-[#10213f]"}>{title}</strong><span className={"text-xs text-[#7488a2]"}>{message}</span></div>
}
