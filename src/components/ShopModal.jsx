import { useState, useEffect } from 'react'
import { X, Store, MapPin } from 'lucide-react'

export default function ShopModal({ isOpen, onClose, onSaveShop, initialShop = null, defaultArea = '' }) {
  const [name, setName] = useState('')
  const [area, setArea] = useState('')
  const [note, setNote] = useState('')

  useEffect(() => {
    if (isOpen) {
      setName(initialShop?.name || '')
      setArea(initialShop?.area || defaultArea || '')
      setNote(initialShop?.note || '')
    }
  }, [isOpen, initialShop, defaultArea])

  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    onSaveShop({
      id: initialShop?.id,
      name: name.trim(),
      area: area.trim(),
      note: note.trim(),
    })
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#23251D]/60 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="window-card w-full sm:max-w-md rounded-t-xl sm:rounded-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#E5E6DE] border-b border-[#23251D] px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono text-xs font-bold">
            <Store className="w-4 h-4 text-[#F54E00]" />
            <span>{initialShop ? 'EDIT SHOP' : 'ADD NEW SHOP'}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-tactile p-1.5 bg-[#FAFBF8] rounded"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-xs font-mono font-bold uppercase text-[#525647] mb-1.5">
              ဆိုင်အမည် (Shop Name) *
            </label>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ဥပမာ - Shwe ဆေးဆိုင်"
              className="w-full px-3.5 py-3 bg-[#FAFBF8] border-2 border-[#23251D] rounded-md font-semibold text-base focus:outline-none focus:border-[#F54E00]"
            />
          </div>

          <div>
            <label className="block text-xs font-mono font-bold uppercase text-[#525647] mb-1.5">
              ဧရိယာ / မြို့နယ် (Area / Township)
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#8D9080] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="ဥပမာ - Latha / Pabedan"
                className="w-full pl-9 pr-3.5 py-3 bg-[#FAFBF8] border-[1.5px] border-[#23251D] rounded-md text-base focus:outline-none focus:border-[#F54E00]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono font-bold uppercase text-[#525647] mb-1.5">
              မှတ်ချက် (Owner / Phone / Note)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional: Wholesale / Contact"
              className="w-full px-3.5 py-3 bg-[#FAFBF8] border-[1.5px] border-[#23251D] rounded-md text-base focus:outline-none focus:border-[#F54E00]"
            />
          </div>

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="btn-tactile flex-1 py-3.5 bg-[#E5E6DE] text-[#23251D] font-bold text-sm rounded-md"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-tactile-lg flex-[2] py-3.5 bg-[#F54E00] text-white font-bold text-sm rounded-md"
            >
              {initialShop ? 'Save Changes' : 'Save Shop & Start'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
