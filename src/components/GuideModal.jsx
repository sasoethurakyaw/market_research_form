import { X, BookOpen, CheckSquare } from 'lucide-react'
import { SHORTHAND_CODES, FIELD_CHECKLIST } from '../data/presets'

export default function GuideModal({ isOpen, onClose }) {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 bg-[#23251D]/60 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="window-card w-full sm:max-w-xl max-h-[88vh] flex flex-col rounded-t-xl sm:rounded-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* OS Window Header */}
        <div className="bg-[#E5E6DE] border-b border-[#23251D] px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56] border border-[#23251D]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E] border border-[#23251D]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F] border border-[#23251D]" />
            </div>
            <span className="font-mono text-xs font-bold tracking-tight ml-1">
              FIELD_GUIDE.md — Shorthand &amp; Checklist
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-tactile p-1.5 bg-[#FAFBF8] rounded hover:bg-[#FFE4D8]"
            aria-label="Close guide"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 overflow-y-auto space-y-5">
          {/* 6-Part Short Code */}
          <section className="bg-[#F5F6F0] border border-[#23251D] rounded-md p-3">
            <div className="text-[11px] font-mono font-bold uppercase text-[#F54E00] mb-1.5">
              6-Part Short Code Format (Telegram / Notes)
            </div>
            <p className="font-mono text-xs bg-[#FAFBF8] border border-[#23251D] rounded p-2.5 leading-relaxed">
              [ဆိုင်နာမည်] | [ပစ္စည်း] | [Variant / Size / Ply] | [Brand] | [ဈေးနှုန်း / Unit] | [အရောင်းသွက်မှု]
            </p>
          </section>

          {/* Shorthand Codes */}
          <section>
            <div className="flex items-center gap-1.5 font-bold text-sm mb-2">
              <BookOpen className="w-4 h-4 text-[#F54E00]" />
              <span>အတိုကောက် သင်္ကေတများ (Shorthand Codes)</span>
            </div>
            <div className="border border-[#23251D] rounded-md overflow-hidden divide-y divide-[#23251D]">
              {SHORTHAND_CODES.map((row) => (
                <div key={row.code} className="bg-[#FAFBF8] p-2.5 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 bg-[#FFF0EA] text-[#D94500] border border-[#F54E00] rounded w-fit shrink-0">
                    {row.code}
                  </span>
                  <span className="text-xs text-[#23251D] leading-relaxed">{row.meaning}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Checklist */}
          <section>
            <div className="flex items-center gap-1.5 font-bold text-sm mb-2">
              <CheckSquare className="w-4 h-4 text-[#2E5A44]" />
              <span>ဆိုင်များတွင် မေးမြန်းရန် အဓိက စစ်ဆေးချက် (Checklist)</span>
            </div>
            <ul className="space-y-2">
              {FIELD_CHECKLIST.map((tip, i) => (
                <li
                  key={i}
                  className="bg-[#E8F2EC] border border-[#2E5A44] rounded-md p-3 text-xs text-[#23251D] leading-relaxed flex gap-2"
                >
                  <span className="font-mono font-bold text-[#2E5A44] shrink-0">0{i + 1}.</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="p-3 bg-[#E5E6DE] border-t border-[#23251D]">
          <button
            type="button"
            onClick={onClose}
            className="btn-tactile-lg w-full py-3 bg-[#23251D] text-white font-bold text-sm rounded-md"
          >
            နားလည်ပါပြီ (Close)
          </button>
        </div>
      </div>
    </div>
  )
}
