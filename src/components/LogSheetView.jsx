import { useState, useMemo } from 'react'
import {
  Search,
  Copy,
  Edit3,
  Trash2,
  LayoutGrid,
  Table2,
  BarChart3,
  X,
} from 'lucide-react'
import { ITEM_PRESETS, VELOCITY_OPTIONS } from '../data/presets'
import { formatMMK, formatShortCode, getEntryPrices } from '../utils/storage'

export default function LogSheetView({
  entries,
  shops,
  onEditEntry,
  onDeleteEntry,
  onCopyText,
}) {
  const [search, setSearch] = useState('')
  const [filterItem, setFilterItem] = useState('all')
  const [filterShop, setFilterShop] = useState('all')
  const [filterVelocity, setFilterVelocity] = useState('all')
  const [viewMode, setViewMode] = useState('cards') // 'cards' | 'table' | 'compare'
  const [comparePriceType, setComparePriceType] = useState('retail') // 'retail' | 'wholesale'

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase()
    return entries.filter((e) => {
      if (filterItem !== 'all' && e.itemId !== filterItem) return false
      if (filterShop !== 'all' && e.shopId !== filterShop) return false
      if (filterVelocity !== 'all' && e.velocity !== filterVelocity) return false
      if (q) {
        const hay = [
          e.shopName,
          e.area,
          e.itemShort,
          e.itemName,
          e.variant,
          e.brand,
          e.notes,
        ]
          .join(' ')
          .toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [entries, search, filterItem, filterShop, filterVelocity])

  const groupedForCompare = useMemo(() => {
    const groups = {}
    for (const e of filteredEntries) {
      const { retail, wholesale, wholesaleNote } = getEntryPrices(e)
      const targetPrice = comparePriceType === 'wholesale' ? wholesale : retail
      if (targetPrice <= 0) continue
      const key = e.itemShort || e.itemName || 'Other'
      if (!groups[key]) groups[key] = []
      groups[key].push({ ...e, _comparePrice: targetPrice, _wholesaleNote: wholesaleNote })
    }
    return Object.entries(groups).map(([itemLabel, list]) => {
      const sorted = [...list].sort((a, b) => a._comparePrice - b._comparePrice)
      const prices = sorted.map((x) => x._comparePrice)
      return {
        itemLabel,
        items: sorted,
        minPrice: prices.length ? Math.min(...prices) : 0,
        maxPrice: prices.length ? Math.max(...prices) : 0,
      }
    })
  }, [filteredEntries, comparePriceType])

  const getVelocityBadge = (v) => {
    const found = VELOCITY_OPTIONS.find((opt) => opt.id === v) || VELOCITY_OPTIONS[1]
    return found
  }

  return (
    <div className="space-y-4 pb-28">
      {/* Filter & View Controls */}
      <section className="window-card rounded-lg overflow-hidden">
        <div className="bg-[#E5E6DE] border-b border-[#23251D] px-3.5 py-2 flex items-center justify-between">
          <span className="font-mono text-xs font-bold">
            FIELD RESEARCH LOGS ({filteredEntries.length} / {entries.length})
          </span>
          {filteredEntries.length > 0 && (
            <button
              type="button"
              onClick={() =>
                onCopyText(
                  filteredEntries.map((e) => formatShortCode(e)).join('\n'),
                  `Copied ${filteredEntries.length} short codes!`
                )
              }
              className="btn-tactile px-2.5 py-1 bg-[#FAFBF8] rounded font-mono text-[11px] font-bold flex items-center gap-1"
            >
              <Copy className="w-3 h-3 text-[#F54E00]" />
              Copy Short Codes
            </button>
          )}
        </div>

        <div className="p-3.5 space-y-3">
          {/* View Mode Toggle */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`btn-tactile py-2.5 px-2 rounded-md font-bold text-xs flex items-center justify-center gap-1.5 ${
                viewMode === 'cards'
                  ? 'bg-[#23251D] text-white shadow-none translate-x-[1px] translate-y-[1px]'
                  : 'bg-[#FAFBF8] text-[#23251D]'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`btn-tactile py-2.5 px-2 rounded-md font-bold text-xs flex items-center justify-center gap-1.5 ${
                viewMode === 'table'
                  ? 'bg-[#23251D] text-white shadow-none translate-x-[1px] translate-y-[1px]'
                  : 'bg-[#FAFBF8] text-[#23251D]'
              }`}
            >
              <Table2 className="w-4 h-4" />
              <span>Log Sheet</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('compare')}
              className={`btn-tactile py-2.5 px-2 rounded-md font-bold text-xs flex items-center justify-center gap-1.5 ${
                viewMode === 'compare'
                  ? 'bg-[#F54E00] text-white shadow-none translate-x-[1px] translate-y-[1px]'
                  : 'bg-[#FAFBF8] text-[#23251D]'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Compare</span>
            </button>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#8D9080] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ရှာရန်: ဆိုင်, Brand, Variant, Note..."
              className="w-full pl-9 pr-9 py-2.5 bg-[#F5F6F0] border-[1.5px] border-[#23251D] rounded-md text-sm focus:outline-none focus:border-[#F54E00]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#525647]"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Shop & Velocity dropdowns */}
          <div className="grid grid-cols-2 gap-2">
            <select
              value={filterShop}
              onChange={(e) => setFilterShop(e.target.value)}
              className="px-3 py-2 bg-[#FAFBF8] border-[1.5px] border-[#23251D] rounded-md text-xs font-bold focus:outline-none"
            >
              <option value="all">All Shops ({shops.length})</option>
              {shops.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <select
              value={filterVelocity}
              onChange={(e) => setFilterVelocity(e.target.value)}
              className="px-3 py-2 bg-[#FAFBF8] border-[1.5px] border-[#23251D] rounded-md text-xs font-bold focus:outline-none"
            >
              <option value="all">All Velocity</option>
              <option value="Fast">🔥 Fast Only</option>
              <option value="Mod">⚡ Mod Only</option>
              <option value="Slow">🐢 Slow Only</option>
            </select>
          </div>

          {/* Horizontal Item Filter Chips */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setFilterItem('all')}
              className={`px-3 py-1.5 rounded border border-[#23251D] text-xs font-bold shrink-0 ${
                filterItem === 'all' ? 'bg-[#F54E00] text-white' : 'bg-[#F5F6F0] text-[#23251D]'
              }`}
            >
              All Items
            </button>
            {ITEM_PRESETS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilterItem(item.id)}
                className={`px-3 py-1.5 rounded border border-[#23251D] text-xs font-bold shrink-0 ${
                  filterItem === item.id
                    ? 'bg-[#F54E00] text-white'
                    : 'bg-[#F5F6F0] text-[#23251D]'
                }`}
              >
                {item.shortName}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Empty State */}
      {filteredEntries.length === 0 ? (
        <div className="window-card rounded-lg p-8 text-center space-y-2">
          <div className="font-mono text-sm font-bold text-[#525647]">NO LOGS FOUND</div>
          <p className="text-xs text-[#525647]">
            မှတ်တမ်းမရှိသေးပါ (သို့မဟုတ်) Filter နှင့် ကိုက်ညီသော data မရှိပါ။
          </p>
        </div>
      ) : viewMode === 'cards' ? (
        /* CARDS VIEW */
        <div className="space-y-2.5">
          {filteredEntries.map((entry, idx) => {
            const vBadge = getVelocityBadge(entry.velocity)
            const { retail, wholesale, wholesaleNote } = getEntryPrices(entry)
            return (
              <div key={entry.id} className="window-card rounded-lg p-3.5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[11px] font-bold text-[#525647]">
                        #{filteredEntries.length - idx}
                      </span>
                      <span className="font-bold text-sm text-[#23251D]">{entry.shopName}</span>
                      {entry.area && (
                        <span className="text-[11px] text-[#525647]">({entry.area})</span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 bg-[#23251D] text-white rounded">
                        {entry.itemShort}
                      </span>
                      <span className="font-bold text-sm">{entry.variant}</span>
                      <span className="font-mono text-xs px-2 py-0.5 bg-[#F5F6F0] border border-[#23251D] rounded font-semibold">
                        {entry.brand}
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0 space-y-0.5">
                    {retail > 0 && (
                      <div className="font-mono leading-tight">
                        <span className="text-[10px] text-[#525647] mr-1">လက်လီ</span>
                        <span className="text-base font-extrabold text-[#F54E00]">
                          {formatMMK(retail)}
                        </span>
                      </div>
                    )}
                    {wholesale > 0 && (
                      <div className="font-mono leading-tight">
                        <span className="text-[10px] text-[#2E5A44] mr-1">လက်ကား</span>
                        <span className="text-sm font-extrabold text-[#2E5A44]">
                          {formatMMK(wholesale)}
                        </span>
                      </div>
                    )}
                    <div className="font-mono text-[11px] text-[#525647]">
                      / {entry.unit} {entry.packNote}
                      {wholesaleNote ? ` · ${wholesaleNote}` : ''}
                    </div>
                    <span
                      className={`inline-block mt-1 text-[11px] font-mono font-bold px-2 py-0.5 rounded border ${vBadge.badgeClass}`}
                    >
                      {vBadge.emoji} {vBadge.labelEn}
                    </span>
                  </div>
                </div>

                {(entry.notes || entry.hasPhoto || entry.date) && (
                  <div className="text-xs text-[#525647] flex flex-wrap items-center gap-2 pt-1 border-t border-[#23251D]/15">
                    {entry.date && <span className="font-mono">{entry.date}</span>}
                    {entry.hasPhoto && (
                      <span className="text-[#2E5A44] font-semibold">📷 Photo/Voucher</span>
                    )}
                    {entry.notes && <span>📝 {entry.notes}</span>}
                  </div>
                )}

                {/* 6-Part Short Code Preview & Actions */}
                <div className="bg-[#F5F6F0] border border-[#23251D]/30 rounded px-2.5 py-1.5 font-mono text-[11px] text-[#525647] break-all">
                  {formatShortCode(entry)}
                </div>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onCopyText(formatShortCode(entry), 'Short code copied!')}
                    className="btn-tactile px-3 py-2 bg-[#FAFBF8] rounded text-xs font-bold flex items-center gap-1"
                  >
                    <Copy className="w-3.5 h-3.5 text-[#F54E00]" />
                    <span>Copy</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditEntry(entry)}
                    className="btn-tactile px-3 py-2 bg-[#FAFBF8] rounded text-xs font-bold flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteEntry(entry.id)}
                    className="btn-tactile px-3 py-2 bg-[#FFE4D8] text-[#D94500] rounded text-xs font-bold flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      ) : viewMode === 'table' ? (
        /* LOG SHEET TABLE VIEW (Matching .docx Section 4) */
        <div className="window-card rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#E5E6DE] border-b-2 border-[#23251D] font-mono">
                  <th className="p-2.5 border-r border-[#23251D]/30">စဉ်</th>
                  <th className="p-2.5 border-r border-[#23251D]/30">ဆိုင်အမည်</th>
                  <th className="p-2.5 border-r border-[#23251D]/30">ပစ္စည်း</th>
                  <th className="p-2.5 border-r border-[#23251D]/30">Variant / Size / Ply</th>
                  <th className="p-2.5 border-r border-[#23251D]/30">Brand</th>
                  <th className="p-2.5 border-r border-[#23251D]/30">လက်လီ (Retail)</th>
                  <th className="p-2.5 border-r border-[#23251D]/30">လက်ကား (Wholesale)</th>
                  <th className="p-2.5 border-r border-[#23251D]/30">Unit</th>
                  <th className="p-2.5 border-r border-[#23251D]/30">အရောင်းသွက်မှု</th>
                  <th className="p-2.5 border-r border-[#23251D]/30">မှတ်ချက် / ပုံ</th>
                  <th className="p-2.5 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#23251D]/30">
                {filteredEntries.map((e, i) => {
                  const { retail, wholesale, wholesaleNote } = getEntryPrices(e)
                  return (
                  <tr key={e.id} className="bg-[#FAFBF8] hover:bg-[#FFF0EA]/60">
                    <td className="p-2.5 font-mono border-r border-[#23251D]/20">{i + 1}</td>
                    <td className="p-2.5 font-bold border-r border-[#23251D]/20 whitespace-nowrap">
                      {e.shopName}
                    </td>
                    <td className="p-2.5 font-mono font-bold border-r border-[#23251D]/20 whitespace-nowrap">
                      {e.itemShort}
                    </td>
                    <td className="p-2.5 border-r border-[#23251D]/20 min-w-[140px]">
                      {e.variant}
                    </td>
                    <td className="p-2.5 font-mono border-r border-[#23251D]/20 whitespace-nowrap">
                      {e.brand}
                    </td>
                    <td className="p-2.5 font-mono font-bold text-[#F54E00] border-r border-[#23251D]/20 whitespace-nowrap">
                      {retail > 0 ? formatMMK(retail) : '-'}
                    </td>
                    <td className="p-2.5 font-mono font-bold text-[#2E5A44] border-r border-[#23251D]/20 whitespace-nowrap">
                      {wholesale > 0
                        ? `${formatMMK(wholesale)}${wholesaleNote ? ` (${wholesaleNote})` : ''}`
                        : '-'}
                    </td>
                    <td className="p-2.5 font-mono border-r border-[#23251D]/20 whitespace-nowrap">
                      /{e.unit} {e.packNote}
                    </td>
                    <td className="p-2.5 font-mono border-r border-[#23251D]/20 whitespace-nowrap">
                      {e.velocity === 'Fast' ? '🔥 Fast' : e.velocity}
                    </td>
                    <td className="p-2.5 border-r border-[#23251D]/20 min-w-[120px]">
                      {e.hasPhoto ? '📷 ' : ''}
                      {e.notes || '-'}
                    </td>
                    <td className="p-2.5 whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditEntry(e)}
                          className="p-1.5 border border-[#23251D] rounded bg-[#F5F6F0]"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteEntry(e.id)}
                          className="p-1.5 border border-[#23251D] rounded bg-[#FFE4D8] text-[#D94500]"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* COMPARE PRICES VIEW */
        <div className="space-y-3">
          {/* Retail vs Wholesale Compare Toggle */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setComparePriceType('retail')}
              className={`btn-tactile py-2.5 px-3 rounded-md font-bold text-xs ${
                comparePriceType === 'retail'
                  ? 'bg-[#23251D] text-white shadow-none translate-x-[1px] translate-y-[1px]'
                  : 'bg-[#FAFBF8] text-[#23251D]'
              }`}
            >
              🏷️ လက်လီ (Retail) နှိုင်းယှဉ်ရန်
            </button>
            <button
              type="button"
              onClick={() => setComparePriceType('wholesale')}
              className={`btn-tactile py-2.5 px-3 rounded-md font-bold text-xs ${
                comparePriceType === 'wholesale'
                  ? 'bg-[#2E5A44] text-white shadow-none translate-x-[1px] translate-y-[1px]'
                  : 'bg-[#FAFBF8] text-[#23251D]'
              }`}
            >
              📦 လက်ကား (Wholesale) နှိုင်းယှဉ်ရန်
            </button>
          </div>

          {groupedForCompare.length === 0 ? (
            <div className="window-card rounded-lg p-6 text-center text-xs text-[#525647]">
              {comparePriceType === 'wholesale'
                ? 'လက်ကားဈေး မှတ်တမ်း မရှိသေးပါ။'
                : 'လက်လီဈေး မှတ်တမ်း မရှိသေးပါ။'}
            </div>
          ) : (
            groupedForCompare.map((group) => (
              <section key={group.itemLabel} className="window-card rounded-lg overflow-hidden">
                <div className="bg-[#E5E6DE] border-b border-[#23251D] px-3.5 py-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-extrabold uppercase">
                    {group.itemLabel} ({group.items.length})
                  </span>
                  <span className="font-mono text-[11px] font-bold text-[#2E5A44]">
                    {formatMMK(group.minPrice)} – {formatMMK(group.maxPrice)} MMK
                  </span>
                </div>
                <div className="divide-y divide-[#23251D]/25">
                  {group.items.map((e) => {
                    const isLowest = group.items.length > 1 && e._comparePrice === group.minPrice
                    const isHighest =
                      group.items.length > 1 &&
                      e._comparePrice === group.maxPrice &&
                      group.maxPrice !== group.minPrice
                    return (
                      <div
                        key={e.id}
                        className={`p-3 flex items-center justify-between gap-2 ${
                          isLowest ? 'bg-[#E8F2EC]/70' : isHighest ? 'bg-[#FFF0EA]/70' : 'bg-[#FAFBF8]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-bold text-sm">{e.shopName}</span>
                            <span className="font-mono text-xs px-1.5 py-0.5 bg-[#FAFBF8] border border-[#23251D] rounded">
                              {e.brand}
                            </span>
                            {isLowest && (
                              <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 bg-[#2E5A44] text-white rounded">
                                LOWEST
                              </span>
                            )}
                            {isHighest && (
                              <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 bg-[#F54E00] text-white rounded">
                                HIGHEST
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-[#525647] mt-0.5 truncate">
                            {e.variant}
                            {e._wholesaleNote ? ` · ${e._wholesaleNote}` : ''}
                            {e.notes ? ` · ${e.notes}` : ''}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-mono font-extrabold text-sm text-[#23251D]">
                            {formatMMK(e._comparePrice)}
                          </div>
                          <div className="font-mono text-[11px] text-[#525647]">
                            /{e.unit} {e.packNote}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>
            ))
          )}
        </div>
      )}
    </div>
  )
}
