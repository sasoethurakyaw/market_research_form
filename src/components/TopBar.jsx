import { HelpCircle, Database } from 'lucide-react'

export default function TopBar({ totalEntries, activeShop, onOpenGuide, onGoEntry }) {
  return (
    <header className="sticky top-0 z-40 w-full h-11 bg-[#E5E6DE] border-b border-[#23251D] px-3 sm:px-5 flex items-center justify-between text-xs font-mono select-none shadow-[0px_1px_0px_rgba(35,37,29,0.1)]">
      <button
        type="button"
        onClick={onGoEntry}
        className="flex items-center gap-2 font-bold text-[#23251D] hover:text-[#F54E00] transition-colors shrink-0 group"
      >
        <div className="w-6 h-6 rounded bg-[#EEEFE9] border border-[#23251D] shadow-[1px_1px_0px_#23251D] flex items-center justify-center shrink-0 group-hover:border-[#F54E00] transition-colors">
          <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M3.5 4.5L7 8L3.5 11.5"
              stroke="#F54E00"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line
              x1="8.5"
              y1="11.5"
              x2="13"
              y2="11.5"
              stroke="#23251D"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="tracking-tight text-sm font-extrabold font-mono">FIELD-OS</span>
          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 bg-[#FAFBF8] border border-[#23251D] rounded text-[#2E5A44] font-semibold shadow-[1px_1px_0px_#23251D]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#27C93F] inline-block" />
            local
          </span>
        </div>
      </button>

      <div className="flex items-center gap-2 min-w-0">
        {activeShop && (
          <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 bg-[#FAFBF8] border border-[#23251D] rounded text-[11px] max-w-[200px] truncate">
            <span className="text-[#F54E00] font-bold">SHOP:</span>
            <span className="truncate font-semibold">{activeShop.name}</span>
          </div>
        )}

        <div className="flex items-center gap-1 px-2 py-1 bg-[#FAFBF8] border border-[#23251D] rounded shadow-[1px_1px_0px_#23251D] text-[11px] font-bold">
          <Database className="w-3 h-3 text-[#F54E00]" />
          <span>{totalEntries}</span>
          <span className="hidden xs:inline text-[#525647] font-normal">logs</span>
        </div>

        <button
          type="button"
          onClick={onOpenGuide}
          className="btn-tactile flex items-center gap-1 px-2.5 py-1 bg-[#FAFBF8] hover:bg-[#FFF0EA] rounded text-[11px] font-bold text-[#23251D]"
          title="Shorthand Codes & Field Checklist"
        >
          <HelpCircle className="w-3.5 h-3.5 text-[#F54E00]" />
          <span>Guide</span>
        </button>
      </div>
    </header>
  )
}
