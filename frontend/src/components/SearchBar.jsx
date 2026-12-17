import { Search } from 'lucide-react'

export default function SearchBar({ value, onChange, onSubmit, placeholder = 'Search by EPF number...' }) {
  return <form className={"flex h-[43px] max-w-[620px] overflow-hidden rounded-[5px] border border-[#d7dfe0] focus-within:border-[#60a5fa] focus-within:shadow-[0_0_0_3px_#dbeafe]"} onSubmit={onSubmit}><Search className={"m-3 shrink-0 text-[#7a91ad]"} size={19} /><input className={"min-w-0 flex-1 border-0 text-[13px] text-[#10213f] outline-none placeholder:text-[#91a2b8]"} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-label={placeholder} /><button className={"cursor-pointer border-0 bg-[#2563eb] px-[17px] text-[13px] font-semibold text-white hover:bg-[#1d4ed8]"} type="submit">Search <span className={"ml-1 text-[#f3b0aa]"}>↵</span></button></form>
}
