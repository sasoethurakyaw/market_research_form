import { useState, useRef } from 'react'
import {
  Store,
  Plus,
  Edit3,
  Trash2,
  Download,
  Copy,
  Upload,
  Database,
  Sparkles,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react'
import {
  entriesToCSV,
  formatShortCode,
  downloadFile,
  getStorageUsageKB,
  getTodayDate,
} from '../utils/storage'

export default function ShopsExportView({
  shops,
  entries,
  customBrands,
  savedCombos,
  onOpenAddShop,
  onEditShop,
  onDeleteShop,
  onGoLogShop,
  onCopyText,
  onLoadSampleData,
  onImportBackup,
  onClearAllData,
}) {
  const fileInputRef = useRef(null)
  const [confirmClear, setConfirmClear] = useState(false)

  const storageKB = getStorageUsageKB()

  const handleExportCSV = () => {
    if (entries.length === 0) return
    const csv = entriesToCSV(entries)
    downloadFile(csv, `medical-field-research-${getTodayDate()}.csv`, 'text/csv;charset=utf-8;')
  }

  const handleExportJSON = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      version: 1,
      shops,
      entries,
      customBrands,
      savedCombos,
    }
    downloadFile(
      JSON.stringify(payload, null, 2),
      `field-os-backup-${getTodayDate()}.json`,
      'application/json'
    )
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result))
        onImportBackup(parsed)
      } catch {
        alert('Invalid JSON backup file.')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="space-y-4 pb-28">
      {/* 1. SHOPS DIRECTORY */}
      <section className="window-card rounded-lg overflow-hidden">
        <div className="bg-[#E5E6DE] border-b border-[#23251D] px-3.5 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono text-xs font-bold">
            <Store className="w-4 h-4 text-[#F54E00]" />
            <span>VISITED SHOPS ({shops.length})</span>
          </div>
          <button
            type="button"
            onClick={onOpenAddShop}
            className="btn-tactile px-3 py-1 bg-[#F54E00] text-white rounded text-xs font-bold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Shop</span>
          </button>
        </div>

        {shops.length === 0 ? (
          <div className="p-5 text-center space-y-2">
            <p className="text-xs text-[#525647]">ဆိုင်စာရင်း မရှိသေးပါ။</p>
            <button
              type="button"
              onClick={onOpenAddShop}
              className="btn-tactile px-4 py-2.5 bg-[#F54E00] text-white rounded-md text-xs font-bold"
            >
              + ဆိုင်အသစ်ထည့်မယ်
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#23251D]">
            {shops.map((shop) => {
              const count = entries.filter((e) => e.shopId === shop.id).length
              return (
                <div
                  key={shop.id}
                  className="p-3.5 bg-[#FAFBF8] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-base">{shop.name}</span>
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 bg-[#E8F2EC] text-[#2E5A44] border border-[#2E5A44] rounded">
                        {count} logs
                      </span>
                    </div>
                    {(shop.area || shop.note) && (
                      <div className="text-xs text-[#525647] mt-0.5">
                        {shop.area}
                        {shop.area && shop.note ? ' · ' : ''}
                        {shop.note}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onGoLogShop(shop.id)}
                      className="btn-tactile px-3 py-2 bg-[#FFF0EA] text-[#D94500] border-[#F54E00] rounded text-xs font-bold flex items-center gap-1"
                    >
                      <span>Log Prices</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditShop(shop)}
                      className="btn-tactile p-2 bg-[#F5F6F0] rounded"
                      aria-label={`Edit ${shop.name}`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteShop(shop.id)}
                      className="btn-tactile p-2 bg-[#FFE4D8] text-[#D94500] rounded"
                      aria-label={`Delete ${shop.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* 2. EXPORT & LOCAL STORAGE BACKUP */}
      <section className="window-card rounded-lg overflow-hidden">
        <div className="bg-[#E5E6DE] border-b border-[#23251D] px-3.5 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono text-xs font-bold">
            <Database className="w-4 h-4 text-[#F54E00]" />
            <span>EXPORT &amp; LOCAL STORAGE</span>
          </div>
          <span className="font-mono text-[11px] font-bold text-[#2E5A44]">
            {storageKB} KB used
          </span>
        </div>

        <div className="p-3.5 space-y-3">
          <p className="text-xs text-[#525647] leading-relaxed">
            Data အားလုံးကို သင့်ဖုန်း/Browser ၏ <code className="font-mono font-bold">localStorage</code>{' '}
            ထဲတွင် အလိုအလျောက် သိမ်းဆည်းထားပါသည်။ ညနေပိုင်း Excel / Telegram ထဲကူးထည့်ရန် အောက်ပါ Export
            button များကို အသုံးပြုနိုင်ပါသည်။
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={entries.length === 0}
              onClick={handleExportCSV}
              className="btn-tactile-lg py-3.5 px-4 bg-[#2E5A44] text-white rounded-md font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-45"
            >
              <Download className="w-4 h-4" />
              <span>Export Excel CSV ({entries.length})</span>
            </button>

            <button
              type="button"
              disabled={entries.length === 0}
              onClick={() =>
                onCopyText(
                  entries.map((e) => formatShortCode(e)).join('\n'),
                  `Copied all ${entries.length} Short Codes!`
                )
              }
              className="btn-tactile-lg py-3.5 px-4 bg-[#F54E00] text-white rounded-md font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-45"
            >
              <Copy className="w-4 h-4" />
              <span>Copy All Short Codes</span>
            </button>

            <button
              type="button"
              onClick={handleExportJSON}
              className="btn-tactile py-3 px-4 bg-[#FAFBF8] rounded-md font-bold text-xs flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4 text-[#23251D]" />
              <span>Backup JSON File</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-tactile py-3 px-4 bg-[#FAFBF8] rounded-md font-bold text-xs flex items-center justify-center gap-2"
            >
              <Upload className="w-4 h-4 text-[#23251D]" />
              <span>Restore JSON Backup</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          <div className="pt-3 border-t border-[#23251D]/20 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={onLoadSampleData}
              className="btn-tactile px-3.5 py-2.5 bg-[#FFF0EA] text-[#D94500] border-[#F54E00] rounded-md text-xs font-bold flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Load Doc Sample Data (7 items)</span>
            </button>

            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="btn-tactile px-3.5 py-2.5 bg-[#F5F6F0] text-[#D94500] rounded-md text-xs font-bold flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All Data</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#D94500] flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Sure?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAllData()
                    setConfirmClear(false)
                  }}
                  className="btn-tactile px-3 py-2 bg-[#FF5F56] text-white rounded text-xs font-bold"
                >
                  Yes, Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="btn-tactile px-3 py-2 bg-[#E5E6DE] rounded text-xs font-bold"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
