import { ClipboardPlus, Table2, Store } from 'lucide-react'

export default function BottomNav({ activeTab, onChangeTab, entryCount, shopCount }) {
  const tabs = [
    {
      id: 'entry',
      label: 'မှတ်မယ်',
      sub: 'Entry',
      icon: ClipboardPlus,
    },
    {
      id: 'logs',
      label: 'ဇယား',
      sub: `Logs (${entryCount})`,
      icon: Table2,
    },
    {
      id: 'shops',
      label: 'ဆိုင် / Export',
      sub: `Shops (${shopCount})`,
      icon: Store,
    },
  ]

  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#E5E6DE] border-t-2 border-[#23251D] px-2 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]"
    >
      <div className="max-w-3xl mx-auto grid grid-cols-3 gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              className={`flex flex-col items-center justify-center py-2 px-1 rounded-md border-[1.5px] border-[#23251D] transition-all ${
                isActive
                  ? 'bg-[#F54E00] text-white shadow-none translate-x-[1px] translate-y-[1px]'
                  : 'bg-[#FAFBF8] text-[#23251D] shadow-[2px_2px_0px_#23251D] hover:bg-[#FFF0EA]'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="text-xs sm:text-sm font-bold leading-tight">{tab.label}</span>
              </div>
              <span
                className={`text-[10px] font-mono leading-tight mt-0.5 ${
                  isActive ? 'text-white/90' : 'text-[#525647]'
                }`}
              >
                {tab.sub}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
