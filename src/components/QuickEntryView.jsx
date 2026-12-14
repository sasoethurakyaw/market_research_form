import { useState, useEffect, useRef, useMemo } from 'react'
import {
  Shield,
  Hand,
  Disc,
  Bandage,
  Grid,
  Layers,
  Package,
  PlusCircle,
  Store,
  Plus,
  Check,
  Copy,
  Edit3,
  Trash2,
  Camera,
  RotateCcw,
  Sparkles,
  ArrowRight,
  CopyPlus,
  Zap,
  BookmarkPlus,
  X,
} from 'lucide-react'
import { ITEM_PRESETS, VELOCITY_OPTIONS, QUICK_NOTE_CHIPS } from '../data/presets'
import { formatMMK, formatShortCode, comboSignature } from '../utils/storage'

const ICON_MAP = {
  Shield,
  Hand,
  Disc,
  Bandage,
  Grid,
  Layers,
  Package,
  PlusCircle,
}

function buildVariantString(itemId, selections) {
  const parts = Object.values(selections).flat().filter(Boolean)
  if (parts.length === 0) return ''
  if (itemId === 'gloves') {
    return parts.join(' - ')
  }
  return parts.join(' ')
}

export default function QuickEntryView({
  shops,
  activeShopId,
  onSelectShop,
  onOpenAddShop,
  onQuickCreateShop,
  activeDate,
  onChangeDate,
  entries,
  customBrands,
  savedCombos = [],
  onSaveCombo,
  onDeleteCombo,
  onAddCustomBrand,
  onSaveEntry,
  editingEntry,
  onCancelEdit,
  onStartEdit,
  onDeleteEntry,
  onCopyText,
}) {
  const itemSectionRef = useRef(null)
  const priceInputRef = useRef(null)

  const [selectedItemId, setSelectedItemId] = useState('mask')
  const [customItemName, setCustomItemName] = useState('')
  const [chipSelections, setChipSelections] = useState({})
  const [variantText, setVariantText] = useState('')
  const [brand, setBrand] = useState('')
  const [newBrandInput, setNewBrandInput] = useState('')
  const [showNewBrand, setShowNewBrand] = useState(false)
  const [priceInput, setPriceInput] = useState('')
  const [unit, setUnit] = useState('box')
  const [packNote, setPackNote] = useState('')
  const [velocity, setVelocity] = useState('Fast')
  const [notes, setNotes] = useState('')
  const [hasPhoto, setHasPhoto] = useState(false)

  // Quick inline shop creation when no shop exists
  const [inlineShopName, setInlineShopName] = useState('')
  const [inlineShopArea, setInlineShopArea] = useState('')

  // Per-item draft memory so switching items does not lose variant & brand
  const [itemDrafts, setItemDrafts] = useState({})

  // Rapid inline price & velocity state for Saved Combos Speed-Pad
  const [comboPrices, setComboPrices] = useState({})
  const [comboVelocities, setComboVelocities] = useState({})
  const [showBuilder, setShowBuilder] = useState(true)

  const [formError, setFormError] = useState('')

  const activeShop = useMemo(
    () => shops.find((s) => s.id === activeShopId) || null,
    [shops, activeShopId]
  )

  const selectedItem = useMemo(
    () => ITEM_PRESETS.find((item) => item.id === selectedItemId) || ITEM_PRESETS[0],
    [selectedItemId]
  )

  // Entries recorded at the currently selected shop
  const shopEntries = useMemo(() => {
    if (!activeShopId) return []
    return entries.filter((e) => e.shopId === activeShopId)
  }, [entries, activeShopId])

  // Count per item at current shop
  const itemCountsAtShop = useMemo(() => {
    const map = {}
    for (const e of shopEntries) {
      map[e.itemId] = (map[e.itemId] || 0) + 1
    }
    return map
  }, [shopEntries])

  // Saved Variant+Brand combos for the currently selected item
  const itemCombos = useMemo(() => {
    return savedCombos.filter((c) => {
      if (selectedItemId === 'other') {
        if (c.itemId !== 'other') return false
        if (customItemName.trim()) {
          return (c.itemShort || '').toLowerCase() === customItemName.trim().toLowerCase()
        }
        return true
      }
      return c.itemId === selectedItemId
    })
  }, [savedCombos, selectedItemId, customItemName])

  // Map of comboSignature -> latest logged entry at the active shop
  const shopComboLogs = useMemo(() => {
    const map = new Map()
    for (const e of shopEntries) {
      const sig = comboSignature(e)
      if (!map.has(sig)) {
        map.set(sig, e)
      }
    }
    return map
  }, [shopEntries])

  // Combined brands: item defaults + remembered custom brands
  const availableBrands = useMemo(() => {
    const combined = [...selectedItem.brands, ...customBrands]
    const seen = new Set()
    return combined.filter((b) => {
      const key = b.trim().toLowerCase()
      if (!key || seen.has(key)) return false
      seen.add(key)
      return true
    })
  }, [selectedItem, customBrands])

  // Populate form when editing an existing entry
  useEffect(() => {
    if (editingEntry) {
      setSelectedItemId(editingEntry.itemId || 'other')
      setCustomItemName(editingEntry.itemId === 'other' ? editingEntry.itemName || '' : '')
      setChipSelections({})
      setVariantText(editingEntry.variant || '')
      setBrand(editingEntry.brand || '')
      setPriceInput(editingEntry.price ? String(editingEntry.price) : '')
      setUnit(editingEntry.unit || 'box')
      setPackNote(editingEntry.packNote || '')
      setVelocity(editingEntry.velocity || 'Mod')
      setNotes(editingEntry.notes || '')
      setHasPhoto(Boolean(editingEntry.hasPhoto))
      setShowBuilder(true)
      setFormError('')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [editingEntry])

  const handleSelectItem = (item) => {
    // Save current item's draft before switching
    setItemDrafts((prev) => ({
      ...prev,
      [selectedItemId]: {
        chipSelections,
        variantText,
        brand,
        unit,
        packNote,
        velocity,
      },
    }))

    const restored = itemDrafts[item.id]
    setSelectedItemId(item.id)
    if (restored) {
      setChipSelections(restored.chipSelections || {})
      setVariantText(restored.variantText || '')
      setBrand(restored.brand || '')
      setUnit(restored.unit || item.defaultUnit)
      setPackNote(restored.packNote || '')
      setVelocity(restored.velocity || 'Fast')
    } else {
      setChipSelections({})
      setVariantText('')
      setBrand('')
      setUnit(item.defaultUnit)
      setPackNote('')
    }
    setFormError('')
  }

  const cycleComboVelocity = (comboId, currentVel) => {
    const order = ['Fast', 'Mod', 'Slow']
    const active = comboVelocities[comboId] || currentVel || 'Fast'
    const next = order[(order.indexOf(active) + 1) % order.length]
    setComboVelocities((prev) => ({ ...prev, [comboId]: next }))
  }

  const handleComboMultiplyThousand = (comboId) => {
    const raw = comboPrices[comboId] || ''
    const curr = parseInt(raw.replace(/\D/g, ''), 10) || 0
    if (curr > 0 && curr < 10000) {
      setComboPrices((prev) => ({ ...prev, [comboId]: String(curr * 1000) }))
    }
  }

  const handleQuickSaveCombo = (combo) => {
    if (!activeShop) {
      setFormError('ဆိုင်အမည်ကို အရင်ရွေးချယ်ပါ သို့မဟုတ် အသစ်ထည့်ပါ။')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    const raw = comboPrices[combo.id] || ''
    const numericPrice = parseInt(raw.replace(/\D/g, ''), 10)
    if (!numericPrice || numericPrice <= 0) {
      setFormError(`"${combo.variant} · ${combo.brand}" အတွက် ဈေးနှုန်း ထည့်ပေးပါ။`)
      return
    }

    const chosenVel = comboVelocities[combo.id] || combo.velocity || 'Fast'
    onSaveEntry({
      shopId: activeShop.id,
      shopName: activeShop.name,
      area: activeShop.area || '',
      itemId: combo.itemId,
      itemShort: combo.itemShort,
      itemName: combo.itemName,
      variant: combo.variant,
      brand: combo.brand,
      price: numericPrice,
      unit: combo.unit,
      packNote: combo.packNote || '',
      velocity: chosenVel,
      hasPhoto: false,
      notes: '',
      date: activeDate,
    })

    setComboPrices((prev) => ({ ...prev, [combo.id]: '' }))
    setFormError('')
  }

  const handleLoadComboToForm = (combo) => {
    setChipSelections({})
    setVariantText(combo.variant === '-' ? '' : combo.variant)
    setBrand(combo.brand === '-' ? '' : combo.brand)
    setUnit(combo.unit || selectedItem.defaultUnit)
    setPackNote(combo.packNote || '')
    setVelocity(combo.velocity || 'Fast')
    setShowBuilder(true)
    setTimeout(() => {
      priceInputRef.current?.focus()
      priceInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 60)
  }

  const handlePinCurrentCombo = () => {
    if (selectedItem.id === 'other' && !customItemName.trim()) {
      setFormError('အခြားပစ္စည်းအမည် ထည့်ပေးပါ။')
      return
    }
    onSaveCombo({
      itemId: selectedItem.id,
      itemShort: selectedItem.id === 'other' ? customItemName.trim() : selectedItem.shortName,
      itemName: selectedItem.id === 'other' ? customItemName.trim() : selectedItem.nameEn,
      variant: variantText.trim() || '-',
      brand: brand.trim() || '-',
      unit,
      packNote: packNote.trim(),
      velocity,
      lastPrice: parsedPrice,
    })
  }

  const handleToggleChip = (group, option) => {
    setChipSelections((prev) => {
      const current = prev[group.key]
      let nextGroupVal
      if (group.multi) {
        const arr = Array.isArray(current) ? current : []
        nextGroupVal = arr.includes(option) ? arr.filter((x) => x !== option) : [...arr, option]
      } else {
        nextGroupVal = current === option ? '' : option
      }
      const next = { ...prev, [group.key]: nextGroupVal }
      const built = buildVariantString(selectedItem.id, next)
      setVariantText(built)
      return next
    })
  }

  const handleAddBrand = () => {
    const trimmed = newBrandInput.trim()
    if (!trimmed) return
    onAddCustomBrand(trimmed)
    setBrand(trimmed)
    setNewBrandInput('')
    setShowNewBrand(false)
  }

  const handlePriceQuickAdd = (delta) => {
    const curr = parseInt(priceInput.replace(/\D/g, ''), 10) || 0
    const next = Math.max(0, curr + delta)
    setPriceInput(next > 0 ? String(next) : '')
  }

  const handleMultiplyThousand = () => {
    const curr = parseInt(priceInput.replace(/\D/g, ''), 10) || 0
    if (curr > 0 && curr < 10000) {
      setPriceInput(String(curr * 1000))
    }
  }

  const handleToggleQuickNote = (chip) => {
    setNotes((prev) => {
      const existing = prev
        .split(' · ')
        .map((s) => s.trim())
        .filter(Boolean)
      if (existing.includes(chip)) {
        return existing.filter((s) => s !== chip).join(' · ')
      }
      return [...existing, chip].join(' · ')
    })
  }

  const handleCloneEntry = (entry) => {
    setSelectedItemId(entry.itemId || 'other')
    setCustomItemName(entry.itemId === 'other' ? entry.itemName || '' : '')
    setChipSelections({})
    setVariantText(entry.variant || '')
    setBrand(entry.brand || '')
    setPriceInput('')
    setUnit(entry.unit || 'box')
    setPackNote(entry.packNote || '')
    setVelocity(entry.velocity || 'Fast')
    setNotes('')
    setHasPhoto(false)
    setFormError('')
    setTimeout(() => {
      priceInputRef.current?.focus()
      priceInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 80)
  }

  const handleSubmit = (mode) => {
    if (!activeShop) {
      setFormError('ဆိုင်အမည်ကို အရင်ရွေးချယ်ပါ သို့မဟုတ် အသစ်ထည့်ပါ။')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    const numericPrice = parseInt(String(priceInput).replace(/\D/g, ''), 10)
    if (!numericPrice || numericPrice <= 0) {
      setFormError('ဈေးနှုန်း (MMK) ထည့်ပေးပါ။')
      priceInputRef.current?.focus()
      return
    }
    if (selectedItem.id === 'other' && !customItemName.trim()) {
      setFormError('အခြားပစ္စည်းအမည် ထည့်ပေးပါ။')
      return
    }

    const payload = {
      id: editingEntry?.id,
      shopId: activeShop.id,
      shopName: activeShop.name,
      area: activeShop.area || '',
      itemId: selectedItem.id,
      itemShort: selectedItem.id === 'other' ? customItemName.trim() : selectedItem.shortName,
      itemName: selectedItem.id === 'other' ? customItemName.trim() : selectedItem.nameEn,
      variant: variantText.trim() || '-',
      brand: brand.trim() || '-',
      price: numericPrice,
      unit,
      packNote: packNote.trim(),
      velocity,
      hasPhoto,
      notes: notes.trim(),
      date: activeDate,
    }

    onSaveEntry(payload)
    setFormError('')

    if (mode === 'next-variant') {
      // Keep shop, item, unit, and brand; clear price & notes for rapid next variant
      setPriceInput('')
      setNotes('')
      setHasPhoto(false)
      setTimeout(() => priceInputRef.current?.focus(), 60)
    } else if (mode === 'next-item') {
      setChipSelections({})
      setVariantText('')
      setBrand('')
      setPriceInput('')
      setPackNote('')
      setNotes('')
      setHasPhoto(false)
      itemSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const handleInlineShopSubmit = (e) => {
    e.preventDefault()
    if (!inlineShopName.trim()) return
    onQuickCreateShop({
      name: inlineShopName.trim(),
      area: inlineShopArea.trim(),
      note: '',
    })
    setInlineShopName('')
    setInlineShopArea('')
  }

  const parsedPrice = parseInt(String(priceInput).replace(/\D/g, ''), 10) || 0

  return (
    <div className="space-y-4 pb-28">
      {/* Editing Banner */}
      {editingEntry && (
        <div className="bg-[#FFF0EA] border-2 border-[#F54E00] rounded-lg p-3 flex items-center justify-between gap-2 shadow-brutal-sm">
          <div className="text-xs sm:text-sm">
            <span className="font-mono font-bold text-[#F54E00] uppercase mr-2">EDITING:</span>
            <span className="font-bold">
              {editingEntry.itemShort} — {editingEntry.variant}
            </span>
          </div>
          <button
            type="button"
            onClick={onCancelEdit}
            className="btn-tactile px-3 py-1.5 bg-[#FAFBF8] rounded text-xs font-bold shrink-0"
          >
            Cancel Edit
          </button>
        </div>
      )}

      {/* 1. ACTIVE SHOP BAR */}
      <section className="window-card rounded-lg overflow-hidden">
        <div className="bg-[#E5E6DE] border-b border-[#23251D] px-3.5 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-xs font-bold">
            <Store className="w-4 h-4 text-[#F54E00]" />
            <span>1. ACTIVE SHOP (ဆိုင်ရွေးရန်)</span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={activeDate}
              onChange={(e) => onChangeDate(e.target.value)}
              className="bg-[#FAFBF8] border border-[#23251D] rounded px-2 py-0.5 text-[11px] font-mono font-semibold"
              aria-label="Research Date"
            />
          </div>
        </div>

        <div className="p-3.5 space-y-3">
          {shops.length === 0 ? (
            <form onSubmit={handleInlineShopSubmit} className="space-y-2.5">
              <p className="text-xs text-[#525647]">
                စတင်မှတ်တမ်းတင်ရန် လက်ရှိရောက်နေသော ဆိုင်အမည်ကို ထည့်ပါ —
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={inlineShopName}
                  onChange={(e) => setInlineShopName(e.target.value)}
                  placeholder="ဆိုင်အမည် (ဥပမာ - Shwe ဆေးဆိုင်)"
                  className="w-full px-3.5 py-3 bg-[#F5F6F0] border-2 border-[#23251D] rounded-md font-semibold focus:outline-none focus:border-[#F54E00]"
                />
                <input
                  type="text"
                  value={inlineShopArea}
                  onChange={(e) => setInlineShopArea(e.target.value)}
                  placeholder="မြို့နယ် / Area (ဥပမာ - Latha)"
                  className="w-full px-3.5 py-3 bg-[#F5F6F0] border-[1.5px] border-[#23251D] rounded-md focus:outline-none focus:border-[#F54E00]"
                />
              </div>
              <button
                type="submit"
                className="btn-tactile-lg w-full py-3.5 bg-[#F54E00] text-white font-bold text-sm rounded-md flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>ဆိုင်အသစ်ထည့်ပြီး စမှတ်မယ် (Add Shop)</span>
              </button>
            </form>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {shops.map((shop) => {
                  const isSelected = shop.id === activeShopId
                  const count = entries.filter((e) => e.shopId === shop.id).length
                  return (
                    <button
                      key={shop.id}
                      type="button"
                      onClick={() => onSelectShop(shop.id)}
                      className={`btn-tactile px-3.5 py-2.5 rounded-md text-left flex items-center gap-2 ${
                        isSelected
                          ? 'bg-[#23251D] text-white shadow-none translate-x-[1px] translate-y-[1px]'
                          : 'bg-[#F5F6F0] text-[#23251D] hover:bg-[#FFF0EA]'
                      }`}
                    >
                      <span className="font-bold text-sm">{shop.name}</span>
                      {shop.area && (
                        <span
                          className={`text-[11px] hidden xs:inline ${
                            isSelected ? 'text-[#E5E6DE]' : 'text-[#525647]'
                          }`}
                        >
                          ({shop.area})
                        </span>
                      )}
                      <span
                        className={`text-[11px] font-mono font-bold px-1.5 py-0.5 rounded ${
                          isSelected
                            ? 'bg-[#F54E00] text-white'
                            : 'bg-[#FAFBF8] border border-[#23251D] text-[#23251D]'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  )
                })}

                <button
                  type="button"
                  onClick={onOpenAddShop}
                  className="btn-tactile px-3.5 py-2.5 rounded-md bg-[#FFF0EA] text-[#D94500] border-[#F54E00] font-bold text-sm flex items-center gap-1.5 hover:bg-[#FFE4D8]"
                >
                  <Plus className="w-4 h-4" />
                  <span>ဆိုင်အသစ်</span>
                </button>
              </div>

              {activeShop && (
                <div className="flex items-center justify-between text-xs bg-[#F5F6F0] border border-[#23251D]/30 rounded px-3 py-1.5">
                  <span className="text-[#525647]">
                    Active: <strong className="text-[#23251D]">{activeShop.name}</strong>
                    {activeShop.area ? ` · ${activeShop.area}` : ''}
                  </span>
                  <span className="font-mono font-bold text-[#2E5A44]">
                    {shopEntries.length} items logged
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* 2. ITEM SELECTOR */}
      <section ref={itemSectionRef} className="window-card rounded-lg overflow-hidden">
        <div className="bg-[#E5E6DE] border-b border-[#23251D] px-3.5 py-2 flex items-center justify-between">
          <span className="font-mono text-xs font-bold">2. SELECT ITEM (ပစ္စည်းရွေးရန်)</span>
          <span className="font-mono text-[11px] text-[#525647]">7 Core + Custom</span>
        </div>

        <div className="p-3.5 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {ITEM_PRESETS.map((item) => {
              const Icon = ICON_MAP[item.icon] || Package
              const isSelected = selectedItemId === item.id
              const shopItemCount = itemCountsAtShop[item.id] || 0
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectItem(item)}
                  className={`btn-tactile relative p-3 rounded-md text-left min-h-[70px] flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[#F54E00] text-white shadow-none translate-x-[2px] translate-y-[2px]'
                      : 'bg-[#FAFBF8] text-[#23251D] hover:bg-[#FFF0EA]'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <Icon className={`w-5 h-5 ${isSelected ? 'text-white' : 'text-[#F54E00]'}`} />
                    {shopItemCount > 0 && (
                      <span
                        className={`text-[11px] font-mono font-bold px-1.5 py-0.5 rounded-full border ${
                          isSelected
                            ? 'bg-white text-[#F54E00] border-[#23251D]'
                            : 'bg-[#E8F2EC] text-[#2E5A44] border-[#2E5A44]'
                        }`}
                      >
                        {shopItemCount}
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5">
                    <div className="font-bold text-sm leading-tight">{item.nameEn}</div>
                    <div
                      className={`text-[11px] leading-tight mt-0.5 ${
                        isSelected ? 'text-white/90' : 'text-[#525647]'
                      }`}
                    >
                      {item.nameMy}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>

          {selectedItemId === 'other' && (
            <div>
              <label className="block text-xs font-mono font-bold uppercase text-[#525647] mb-1">
                Custom Item Name *
              </label>
              <input
                type="text"
                value={customItemName}
                onChange={(e) => setCustomItemName(e.target.value)}
                placeholder="ဥပမာ - Syringe 5ml / Alcohol Pad"
                className="w-full px-3.5 py-3 bg-[#F5F6F0] border-2 border-[#23251D] rounded-md font-semibold focus:outline-none focus:border-[#F54E00]"
              />
            </div>
          )}
        </div>
      </section>

      {/* ⚡ SPEED MODE — SAVED VARIANT + BRAND COMBOS FOR THIS PRODUCT */}
      {!editingEntry && itemCombos.length > 0 && (
        <section className="window-card rounded-lg overflow-hidden border-2 border-[#23251D]">
          <div className="bg-[#23251D] text-white px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono text-xs font-bold">
              <Zap className="w-4 h-4 text-[#FFBD2E]" />
              <span>
                FAST COMBOS — {selectedItem.shortName.toUpperCase()} ({itemCombos.length})
              </span>
            </div>
            <span className="text-[11px] font-mono text-[#E5E6DE] hidden xs:inline">
              ပြန်ရွေးစရာမလို ဈေးတန်းမှတ်ရန်
            </span>
          </div>

          <div className="p-2.5 bg-[#F5F6F0] space-y-2">
            <p className="text-[11px] text-[#525647] px-1">
              တစ်ခါမှတ်ပြီးသား Variant + Brand များဖြစ်ပါသည်။ ဈေးနှုန်းထည့်ပြီး <strong>Save</strong> နှိပ်ရုံဖြင့် အမြန်သိမ်းနိုင်ပါသည်။
            </p>

            {itemCombos.map((combo) => {
              const sig = comboSignature(combo)
              const existingAtShop = shopComboLogs.get(sig)
              const activeVel = comboVelocities[combo.id] || combo.velocity || 'Fast'
              const velMeta =
                VELOCITY_OPTIONS.find((v) => v.id === activeVel) || VELOCITY_OPTIONS[0]
              const rawPrice = comboPrices[combo.id] || ''
              const numPrice = parseInt(rawPrice.replace(/\D/g, ''), 10) || 0

              return (
                <div
                  key={combo.id}
                  className={`rounded-md border-[1.5px] border-[#23251D] p-2.5 space-y-2 ${
                    existingAtShop ? 'bg-[#E8F2EC]' : 'bg-[#FAFBF8]'
                  }`}
                >
                  {/* Top info row */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-sm text-[#23251D]">
                          {combo.variant}
                        </span>
                        <span className="font-mono text-xs font-bold px-1.5 py-0.5 bg-[#FFF0EA] text-[#D94500] border border-[#F54E00] rounded">
                          {combo.brand === '-' ? 'No Brand' : combo.brand}
                        </span>
                        <span className="font-mono text-xs text-[#525647]">
                          /{combo.unit} {combo.packNote}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] font-mono">
                        {existingAtShop ? (
                          <span className="text-[#2E5A44] font-bold">
                            ✓ Logged at {activeShop?.name}: {formatMMK(existingAtShop.price)} MMK
                          </span>
                        ) : combo.lastPrice > 0 ? (
                          <span className="text-[#8D9080]">
                            Last price: {formatMMK(combo.lastPrice)} MMK
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleLoadComboToForm(combo)}
                        className="px-2 py-1 bg-[#E5E6DE] border border-[#23251D] rounded text-[11px] font-mono font-bold hover:bg-[#FFF0EA]"
                        title="Load into full form"
                      >
                        Form
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCombo(combo.id)}
                        className="p-1 text-[#8D9080] hover:text-[#D94500]"
                        aria-label="Remove saved combo"
                        title="Remove combo"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Rapid Price Input + Velocity + Save */}
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={rawPrice}
                      onChange={(e) =>
                        setComboPrices((prev) => ({
                          ...prev,
                          [combo.id]: e.target.value.replace(/\D/g, ''),
                        }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleQuickSaveCombo(combo)
                        }
                      }}
                      placeholder={
                        combo.lastPrice > 0 ? `${formatMMK(combo.lastPrice)}...` : 'ဈေးနှုန်း...'
                      }
                      className="flex-1 min-w-0 px-3 py-2.5 bg-white border-[1.5px] border-[#23251D] rounded font-mono text-base font-bold focus:outline-none focus:border-[#F54E00]"
                    />

                    <button
                      type="button"
                      onClick={() => handleComboMultiplyThousand(combo.id)}
                      className="btn-tactile px-2.5 py-2.5 bg-[#FFF0EA] text-[#D94500] border-[#F54E00] rounded font-mono text-xs font-extrabold shrink-0"
                      title="Multiply by 1,000"
                    >
                      ×000
                    </button>

                    <button
                      type="button"
                      onClick={() => cycleComboVelocity(combo.id, combo.velocity)}
                      className={`btn-tactile px-2.5 py-2.5 rounded text-xs font-bold shrink-0 ${velMeta.badgeClass}`}
                      title="Tap to change Fast / Mod / Slow"
                    >
                      {velMeta.emoji}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickSaveCombo(combo)}
                      disabled={numPrice <= 0}
                      className="btn-tactile px-3.5 py-2.5 bg-[#F54E00] text-white rounded font-bold text-sm flex items-center gap-1 shrink-0 disabled:opacity-45"
                    >
                      <Check className="w-4 h-4" />
                      <span>Save</span>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* 3. VARIANT & BRAND BUILDER */}
      <section className="window-card rounded-lg overflow-hidden">
        <div className="bg-[#E5E6DE] border-b border-[#23251D] px-3.5 py-2 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowBuilder((v) => !v)}
            className="font-mono text-xs font-bold text-left flex items-center gap-1.5"
          >
            <span>3. VARIANT &amp; BRAND ({selectedItem.shortName})</span>
            <span className="text-[10px] text-[#525647] font-normal">
              {showBuilder ? '▾' : '▸'}
            </span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handlePinCurrentCombo}
              className="btn-tactile px-2.5 py-1 bg-[#FAFBF8] rounded text-[11px] font-mono font-bold text-[#2E5A44] flex items-center gap-1"
              title="Save this Variant + Brand to Fast Combos"
            >
              <BookmarkPlus className="w-3.5 h-3.5 text-[#F54E00]" />
              <span>Save Combo</span>
            </button>
            {(variantText || Object.keys(chipSelections).length > 0) && (
              <button
                type="button"
                onClick={() => {
                  setChipSelections({})
                  setVariantText('')
                }}
                className="text-[11px] font-mono font-bold text-[#D94500] flex items-center gap-1 hover:underline"
              >
                <RotateCcw className="w-3 h-3" />
                Clear
              </button>
            )}
          </div>
        </div>

        {showBuilder && <div className="p-3.5 space-y-4">
          {/* Smart Variant Chips */}
          {selectedItem.variantGroups.length > 0 && (
            <div className="space-y-3">
              {selectedItem.variantGroups.map((group) => (
                <div key={group.key}>
                  <div className="text-[11px] font-mono font-bold uppercase text-[#525647] mb-1.5">
                    {group.label}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {group.options.map((opt) => {
                      const active = group.multi
                        ? Array.isArray(chipSelections[group.key]) &&
                          chipSelections[group.key].includes(opt)
                        : chipSelections[group.key] === opt
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleToggleChip(group, opt)}
                          className={`btn-tactile px-3.5 py-2.5 rounded-md text-sm font-bold ${
                            active
                              ? 'bg-[#23251D] text-white shadow-none translate-x-[1px] translate-y-[1px]'
                              : 'bg-[#F5F6F0] text-[#23251D] hover:bg-[#FFF0EA]'
                          }`}
                        >
                          {opt}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Editable Variant String */}
          <div>
            <label className="block text-[11px] font-mono font-bold uppercase text-[#525647] mb-1">
              Variant / Size / Ply (တိုက်ရိုက်ရိုက်ပြင်နိုင်သည်)
            </label>
            <input
              type="text"
              value={variantText}
              onChange={(e) => setVariantText(e.target.value)}
              placeholder="အပေါ်က button နှိပ်ပါ သို့မဟုတ် ကိုယ်တိုင်ရိုက်ထည့်ပါ"
              className="w-full px-3.5 py-3 bg-[#FAFBF8] border-[1.5px] border-[#23251D] rounded-md font-semibold text-base focus:outline-none focus:border-[#F54E00]"
            />
          </div>

          {/* Brand Picker */}
          <div className="pt-1 border-t border-[#23251D]/20">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono font-bold uppercase text-[#525647]">
                Brand (တံဆိပ်)
              </span>
              <button
                type="button"
                onClick={() => setShowNewBrand((v) => !v)}
                className="text-xs font-mono font-bold text-[#F54E00] flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                New Brand
              </button>
            </div>

            {showNewBrand && (
              <div className="flex gap-2 mb-2.5">
                <input
                  type="text"
                  value={newBrandInput}
                  onChange={(e) => setNewBrandInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleAddBrand()
                    }
                  }}
                  placeholder="Brand အမည်အသစ်..."
                  className="flex-1 px-3 py-2.5 bg-[#FAFBF8] border-[1.5px] border-[#23251D] rounded-md font-semibold focus:outline-none focus:border-[#F54E00]"
                />
                <button
                  type="button"
                  onClick={handleAddBrand}
                  className="btn-tactile px-4 py-2.5 bg-[#23251D] text-white font-bold text-sm rounded-md"
                >
                  Add
                </button>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {availableBrands.map((b) => {
                const isSelected = brand === b
                return (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBrand(isSelected ? '' : b)}
                    className={`btn-tactile px-3.5 py-2.5 rounded-md text-sm font-bold ${
                      isSelected
                        ? 'bg-[#F54E00] text-white shadow-none translate-x-[1px] translate-y-[1px]'
                        : 'bg-[#F5F6F0] text-[#23251D] hover:bg-[#FFF0EA]'
                    }`}
                  >
                    {b === '-' ? 'No Brand (-)' : b}
                  </button>
                )
              })}
            </div>
          </div>
        </div>}
      </section>

      {/* 4. PRICE, UNIT & SALES VELOCITY */}
      <section className="window-card rounded-lg overflow-hidden">
        <div className="bg-[#E5E6DE] border-b border-[#23251D] px-3.5 py-2 flex items-center justify-between">
          <span className="font-mono text-xs font-bold">4. PRICE, UNIT &amp; VELOCITY</span>
          {parsedPrice > 0 && (
            <span className="font-mono text-xs font-bold text-[#2E5A44]">
              {formatMMK(parsedPrice)} MMK / {unit}
            </span>
          )}
        </div>

        <div className="p-3.5 space-y-4">
          {/* Price Input + Quick Bumps */}
          <div>
            <label className="block text-[11px] font-mono font-bold uppercase text-[#525647] mb-1.5">
              ဈေးနှုန်း (Price in MMK) *
            </label>
            <div className="relative">
              <input
                ref={priceInputRef}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value.replace(/\D/g, ''))}
                placeholder="ဥပမာ 25000"
                className="w-full px-4 py-3.5 pr-20 bg-[#FAFBF8] border-2 border-[#23251D] rounded-md font-mono text-2xl font-bold text-[#23251D] focus:outline-none focus:border-[#F54E00]"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs font-bold px-2 py-1 bg-[#E5E6DE] border border-[#23251D] rounded">
                MMK
              </span>
            </div>

            {parsedPrice > 0 && (
              <div className="mt-1 text-xs font-mono text-[#525647]">
                Preview: <strong className="text-[#23251D]">{formatMMK(parsedPrice)} Kyats</strong>
              </div>
            )}

            {/* Quick Price Helper Buttons */}
            <div className="grid grid-cols-5 gap-1.5 mt-2">
              <button
                type="button"
                onClick={handleMultiplyThousand}
                className="btn-tactile py-2.5 bg-[#FFF0EA] text-[#D94500] border-[#F54E00] rounded font-mono text-xs font-extrabold"
                title="Multiply by 1,000"
              >
                ×000
              </button>
              <button
                type="button"
                onClick={() => handlePriceQuickAdd(500)}
                className="btn-tactile py-2.5 bg-[#F5F6F0] rounded font-mono text-xs font-bold"
              >
                +500
              </button>
              <button
                type="button"
                onClick={() => handlePriceQuickAdd(1000)}
                className="btn-tactile py-2.5 bg-[#F5F6F0] rounded font-mono text-xs font-bold"
              >
                +1k
              </button>
              <button
                type="button"
                onClick={() => handlePriceQuickAdd(5000)}
                className="btn-tactile py-2.5 bg-[#F5F6F0] rounded font-mono text-xs font-bold"
              >
                +5k
              </button>
              <button
                type="button"
                onClick={() => setPriceInput('')}
                className="btn-tactile py-2.5 bg-[#E5E6DE] rounded font-mono text-xs font-bold text-[#525647]"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Unit Picker */}
          <div>
            <div className="text-[11px] font-mono font-bold uppercase text-[#525647] mb-1.5">
              Unit (ရောင်းချသည့် ယူနစ်)
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {['box', 'pack', 'roll', 'doz', 'pc', 'pair'].map((u) => {
                const isSelected = unit === u
                return (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUnit(u)}
                    className={`btn-tactile py-2.5 rounded-md font-mono text-sm font-bold ${
                      isSelected
                        ? 'bg-[#23251D] text-white shadow-none translate-x-[1px] translate-y-[1px]'
                        : 'bg-[#F5F6F0] text-[#23251D] hover:bg-[#FFF0EA]'
                    }`}
                  >
                    /{u}
                  </button>
                )
              })}
            </div>

            {/* Pack Note Chips */}
            <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
              <span className="text-[11px] font-mono text-[#525647] mr-1">Qty note:</span>
              {selectedItem.packNotes.map((pn) => (
                <button
                  key={pn}
                  type="button"
                  onClick={() => setPackNote(packNote === pn ? '' : pn)}
                  className={`px-2.5 py-1 rounded border border-[#23251D] font-mono text-xs font-semibold ${
                    packNote === pn ? 'bg-[#23251D] text-white' : 'bg-[#FAFBF8] text-[#23251D]'
                  }`}
                >
                  {pn}
                </button>
              ))}
              <input
                type="text"
                value={packNote}
                onChange={(e) => setPackNote(e.target.value)}
                placeholder="(e.g. 50pcs)"
                className="px-2.5 py-1 w-28 bg-[#FAFBF8] border border-[#23251D] rounded font-mono text-xs focus:outline-none focus:border-[#F54E00]"
              />
            </div>
          </div>

          {/* Sales Velocity */}
          <div className="pt-1 border-t border-[#23251D]/20">
            <div className="text-[11px] font-mono font-bold uppercase text-[#525647] mb-1.5">
              အရောင်းသွက်မှု (Sales Velocity)
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {VELOCITY_OPTIONS.map((v) => {
                const isSelected = velocity === v.id
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVelocity(v.id)}
                    className={`btn-tactile py-3 px-2 rounded-md flex flex-col items-center justify-center ${
                      isSelected
                        ? `${v.activeClass} shadow-none translate-x-[1px] translate-y-[1px]`
                        : 'bg-[#FAFBF8] text-[#23251D] hover:bg-[#F5F6F0]'
                    }`}
                  >
                    <span className="text-base leading-none">{v.emoji}</span>
                    <span className="font-bold text-sm mt-1">{v.labelEn}</span>
                    <span className="text-[11px] opacity-90">{v.labelMy}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Notes & Photo Flag */}
          <div className="pt-1 border-t border-[#23251D]/20 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-bold uppercase text-[#525647]">
                Quick Notes &amp; Photo Flag
              </span>
              <button
                type="button"
                onClick={() => setHasPhoto((v) => !v)}
                className={`btn-tactile px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 ${
                  hasPhoto ? 'bg-[#2E5A44] text-white' : 'bg-[#F5F6F0] text-[#23251D]'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{hasPhoto ? '📷 Photo Taken ✓' : '📷 Photo / Voucher'}</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {QUICK_NOTE_CHIPS.map((chip) => {
                const isUsed = notes.includes(chip)
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleToggleQuickNote(chip)}
                    className={`px-2.5 py-1.5 rounded border border-[#23251D] text-xs font-semibold ${
                      isUsed
                        ? 'bg-[#E8F2EC] text-[#2E5A44] border-[#2E5A44]'
                        : 'bg-[#FAFBF8] text-[#525647]'
                    }`}
                  >
                    {isUsed ? '✓ ' : '+ '}
                    {chip}
                  </button>
                )
              })}
            </div>

            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="မှတ်ချက် (ဥပမာ - ပစ္စည်းအသားကွာခြားမှု၊ ဘောက်ချာမှတ်ချက်...)"
              className="w-full px-3.5 py-2.5 bg-[#FAFBF8] border-[1.5px] border-[#23251D] rounded-md text-sm focus:outline-none focus:border-[#F54E00]"
            />
          </div>
        </div>
      </section>

      {/* Error Message */}
      {formError && (
        <div className="bg-[#FFE4D8] border-2 border-[#F54E00] rounded-lg p-3 text-sm font-bold text-[#D94500]">
          ⚠ {formError}
        </div>
      )}

      {/* SAVE ACTION BUTTONS */}
      <div className="space-y-2.5">
        {editingEntry ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleSubmit('next-item')}
              className="btn-tactile-lg w-full py-4 px-4 bg-[#F54E00] hover:bg-[#D94500] text-white rounded-lg font-bold text-base flex items-center justify-center gap-2"
            >
              <Check className="w-5 h-5" />
              <span>UPDATE ENTRY (ပြင်ဆင်သိမ်းမယ်)</span>
            </button>
            <button
              type="button"
              onClick={onCancelEdit}
              className="btn-tactile-lg w-full py-4 px-4 bg-[#E5E6DE] text-[#23251D] rounded-lg font-bold text-base"
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleSubmit('next-variant')}
              className="btn-tactile-lg w-full py-4 px-4 bg-[#F54E00] hover:bg-[#D94500] text-white rounded-lg font-bold text-base flex items-center justify-center gap-2"
            >
              <Sparkles className="w-5 h-5" />
              <span>SAVE + NEXT VARIANT (နောက် Size/Brand)</span>
            </button>
            <button
              type="button"
              onClick={() => handleSubmit('next-item')}
              className="btn-tactile-lg w-full py-4 px-4 bg-[#FAFBF8] hover:bg-[#FFF0EA] text-[#23251D] rounded-lg font-bold text-base flex items-center justify-center gap-2"
            >
              <ArrowRight className="w-5 h-5 text-[#F54E00]" />
              <span>SAVE + CHANGE ITEM (ပစ္စည်းပြောင်း)</span>
            </button>
          </div>
        )}
      </div>

      {/* CURRENT SHOP RECENT ENTRIES */}
      {activeShop && (
        <section className="window-card rounded-lg overflow-hidden">
          <div className="bg-[#E5E6DE] border-b border-[#23251D] px-3.5 py-2 flex items-center justify-between">
            <span className="font-mono text-xs font-bold">
              LOGGED AT {activeShop.name.toUpperCase()} ({shopEntries.length})
            </span>
            {shopEntries.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  onCopyText(
                    shopEntries.map((e) => formatShortCode(e)).join('\n'),
                    `${activeShop.name} Short Codes Copied!`
                  )
                }
                className="btn-tactile px-2.5 py-1 bg-[#FAFBF8] rounded font-mono text-[11px] font-bold flex items-center gap-1"
              >
                <Copy className="w-3 h-3 text-[#F54E00]" />
                Copy All
              </button>
            )}
          </div>

          {shopEntries.length === 0 ? (
            <div className="p-4 text-center text-xs text-[#525647]">
              ဒီဆိုင်အတွက် Data မရှိသေးပါ — အပေါ်ကနေ ဈေးနှုန်းစမှတ်နိုင်ပါပြီ။
            </div>
          ) : (
            <div className="divide-y divide-[#23251D]">
              {shopEntries.map((entry) => (
                <div key={entry.id} className="p-3 bg-[#FAFBF8] space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-xs font-bold px-1.5 py-0.5 bg-[#23251D] text-white rounded">
                          {entry.itemShort}
                        </span>
                        <span className="font-bold text-sm">{entry.variant}</span>
                        <span className="font-mono text-xs px-1.5 py-0.5 bg-[#F5F6F0] border border-[#23251D] rounded">
                          {entry.brand}
                        </span>
                      </div>
                      <div className="text-xs text-[#525647] mt-1 flex flex-wrap items-center gap-2">
                        {entry.hasPhoto && <span className="text-[#2E5A44] font-semibold">📷 Photo</span>}
                        {entry.notes && <span>📝 {entry.notes}</span>}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-mono font-bold text-base text-[#F54E00]">
                        {formatMMK(entry.price)}
                      </div>
                      <div className="font-mono text-[11px] text-[#525647]">
                        /{entry.unit} {entry.packNote} ·{' '}
                        {entry.velocity === 'Fast' ? '🔥Fast' : entry.velocity}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCloneEntry(entry)}
                      className="btn-tactile px-2.5 py-1.5 bg-[#FFF0EA] text-[#D94500] border-[#F54E00] rounded text-xs font-bold flex items-center gap-1"
                    >
                      <CopyPlus className="w-3.5 h-3.5" />
                      <span>Clone Variant</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onCopyText(formatShortCode(entry), 'Short code copied!')}
                      className="btn-tactile px-2.5 py-1.5 bg-[#F5F6F0] rounded text-xs font-bold flex items-center gap-1"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartEdit(entry)}
                      className="btn-tactile px-2.5 py-1.5 bg-[#F5F6F0] rounded text-xs font-bold flex items-center gap-1"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      className="btn-tactile px-2.5 py-1.5 bg-[#FFE4D8] text-[#D94500] rounded text-xs font-bold flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
