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
  ArrowLeft,
  ChevronDown,
  Zap,
  X,
  CopyPlus,
  Droplets,
} from 'lucide-react'
import { ITEM_PRESETS, VELOCITY_OPTIONS, QUICK_NOTE_CHIPS } from '../data/presets'
import { formatMMK, formatShortCode, getEntryPrices } from '../utils/storage'

const PRICE_TYPES = [
  { id: 'retail', labelMy: 'လက်လီ', labelEn: 'Retail' },
  { id: 'wholesale', labelMy: 'လက်ကား', labelEn: 'Wholesale' },
  { id: 'both', labelMy: '၂ မျိုးလုံး', labelEn: 'Both' },
]

const WHOLESALE_MOQ_CHIPS = ['5+', '10+', '1 doz+', '1 carton']

const ICON_MAP = {
  Shield,
  Hand,
  Disc,
  Bandage,
  Grid,
  Layers,
  Package,
  PlusCircle,
  Droplets,
}

function buildVariantString(itemId, selections) {
  const parts = Object.values(selections).flat().filter(Boolean)
  if (parts.length === 0) return ''
  return itemId === 'gloves' ? parts.join(' - ') : parts.join(' ')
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
  onDeleteCombo,
  onAddCustomBrand,
  onSaveEntry,
  editingEntry,
  onCancelEdit,
  onStartEdit,
  onDeleteEntry,
  onCopyText,
}) {
  const priceInputRef = useRef(null)

  // Step control: start on product picker unless editing or already picked
  const [isPickingProduct, setIsPickingProduct] = useState(true)
  const [showShopSwitcher, setShowShopSwitcher] = useState(false)

  const [selectedItemId, setSelectedItemId] = useState('mask')
  const [customItemName, setCustomItemName] = useState('')
  const [chipSelections, setChipSelections] = useState({})
  const [variantText, setVariantText] = useState('')
  const [brand, setBrand] = useState('')
  const [newBrandInput, setNewBrandInput] = useState('')
  const [showNewBrand, setShowNewBrand] = useState(false)

  const [unit, setUnit] = useState('box')
  const [packNote, setPackNote] = useState('(50pcs)')
  const [isCustomPackage, setIsCustomPackage] = useState(false)

  const [priceType, setPriceType] = useState('retail')
  const [retailPriceInput, setRetailPriceInput] = useState('')
  const [wholesalePriceInput, setWholesalePriceInput] = useState('')
  const [wholesaleNote, setWholesaleNote] = useState('')
  const [velocity, setVelocity] = useState('Fast')
  const [showNoteSection, setShowNoteSection] = useState(false)
  const [notes, setNotes] = useState('')
  const [hasPhoto, setHasPhoto] = useState(false)

  // Per-item draft memory so switching items keeps last Brand/Variant/Package
  const [itemDrafts, setItemDrafts] = useState({})

  // Quick inline shop creation when no shop exists
  const [inlineShopName, setInlineShopName] = useState('')
  const [inlineShopArea, setInlineShopArea] = useState('')
  const [formError, setFormError] = useState('')

  const activeShop = useMemo(
    () => shops.find((s) => s.id === activeShopId) || null,
    [shops, activeShopId]
  )

  const selectedItem = useMemo(
    () => ITEM_PRESETS.find((item) => item.id === selectedItemId) || ITEM_PRESETS[0],
    [selectedItemId]
  )

  const shopEntries = useMemo(() => {
    if (!activeShopId) return []
    return entries.filter((e) => e.shopId === activeShopId)
  }, [entries, activeShopId])

  const itemCountsAtShop = useMemo(() => {
    const map = {}
    for (const e of shopEntries) {
      map[e.itemId] = (map[e.itemId] || 0) + 1
    }
    return map
  }, [shopEntries])

  const currentProductEntriesAtShop = useMemo(
    () => shopEntries.filter((e) => e.itemId === selectedItemId),
    [shopEntries, selectedItemId]
  )

  const itemCombos = useMemo(() => {
    return savedCombos.filter((c) => c.itemId === selectedItemId)
  }, [savedCombos, selectedItemId])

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

  // Check if current (unit, packNote) matches one of the item's preset packages
  const matchesPresetPackage = useMemo(() => {
    return selectedItem.packages.some(
      (p) => p.unit === unit && (p.packNote || '') === (packNote || '')
    )
  }, [selectedItem, unit, packNote])

  // Populate form when editing an existing entry
  useEffect(() => {
    if (editingEntry) {
      const preset = ITEM_PRESETS.find((i) => i.id === editingEntry.itemId) || ITEM_PRESETS[0]
      setSelectedItemId(editingEntry.itemId || 'other')
      setCustomItemName(editingEntry.itemId === 'other' ? editingEntry.itemName || '' : '')
      setChipSelections({})
      setVariantText(editingEntry.variant === '-' ? '' : editingEntry.variant || '')
      setBrand(editingEntry.brand === '-' ? '' : editingEntry.brand || '')
      const u = editingEntry.unit || preset.defaultUnit
      const pn = editingEntry.packNote || ''
      setUnit(u)
      setPackNote(pn)
      const isPreset = preset.packages.some((p) => p.unit === u && (p.packNote || '') === pn)
      setIsCustomPackage(!isPreset)
      const { retail, wholesale, priceType: pt, wholesaleNote: wsNote } = getEntryPrices(editingEntry)
      setPriceType(pt)
      setRetailPriceInput(retail > 0 ? String(retail) : '')
      setWholesalePriceInput(wholesale > 0 ? String(wholesale) : '')
      setWholesaleNote(wsNote || '')
      setVelocity(editingEntry.velocity || 'Mod')
      const hasAnyNote = Boolean(editingEntry.notes || editingEntry.hasPhoto)
      setShowNoteSection(hasAnyNote)
      setNotes(editingEntry.notes || '')
      setHasPhoto(Boolean(editingEntry.hasPhoto))
      setIsPickingProduct(false)
      setFormError('')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [editingEntry])

  const handleChooseProduct = (item) => {
    // Save current item draft before switching
    if (!isPickingProduct) {
      setItemDrafts((prev) => ({
        ...prev,
        [selectedItemId]: {
          chipSelections,
          variantText,
          brand,
          unit,
          packNote,
          isCustomPackage,
          velocity,
        },
      }))
    }

    const restored = itemDrafts[item.id]
    setSelectedItemId(item.id)
    if (restored) {
      setChipSelections(restored.chipSelections || {})
      setVariantText(restored.variantText || '')
      setBrand(restored.brand || '')
      setUnit(restored.unit || item.defaultUnit)
      setPackNote(restored.packNote ?? item.defaultPackNote ?? '')
      setIsCustomPackage(Boolean(restored.isCustomPackage))
      setVelocity(restored.velocity || 'Fast')
    } else {
      setChipSelections({})
      setVariantText('')
      setBrand('')
      setUnit(item.defaultUnit)
      setPackNote(item.defaultPackNote || '')
      setIsCustomPackage(false)
      setVelocity('Fast')
    }
    setRetailPriceInput('')
    setWholesalePriceInput('')
    setWholesaleNote('')
    setFormError('')
    setIsPickingProduct(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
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
      setVariantText(buildVariantString(selectedItem.id, next))
      return next
    })
  }

  const handleSelectPackage = (pkg) => {
    setUnit(pkg.unit)
    setPackNote(pkg.packNote || '')
    setIsCustomPackage(false)
  }

  const handleQuickFillCombo = (combo) => {
    if (combo.itemId === 'other' && combo.itemName) {
      setCustomItemName(combo.itemName)
    }
    setChipSelections({})
    setVariantText(combo.variant === '-' ? '' : combo.variant)
    setBrand(combo.brand === '-' ? '' : combo.brand)
    const u = combo.unit || selectedItem.defaultUnit
    const pn = combo.packNote || ''
    setUnit(u)
    setPackNote(pn)
    const isPreset = selectedItem.packages.some(
      (p) => p.unit === u && (p.packNote || '') === pn
    )
    setIsCustomPackage(!isPreset)
    if (combo.priceType) {
      setPriceType(combo.priceType)
    }
    if (combo.wholesaleNote) {
      setWholesaleNote(combo.wholesaleNote)
    }
    setVelocity(combo.velocity || 'Fast')
    setFormError('')
    setTimeout(() => {
      priceInputRef.current?.focus()
      priceInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 60)
  }

  const handleAddBrand = () => {
    const trimmed = newBrandInput.trim()
    if (!trimmed) return
    onAddCustomBrand(trimmed)
    setBrand(trimmed)
    setNewBrandInput('')
    setShowNewBrand(false)
  }

  const bumpPrice = (setter, delta) => {
    setter((prev) => {
      const curr = parseInt(prev.replace(/\D/g, ''), 10) || 0
      const next = Math.max(0, curr + delta)
      return next > 0 ? String(next) : ''
    })
  }

  const multiplyThousand = (setter) => {
    setter((prev) => {
      const curr = parseInt(prev.replace(/\D/g, ''), 10) || 0
      return curr > 0 && curr < 10000 ? String(curr * 1000) : prev
    })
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

  const handleResetVariantAndBrand = () => {
    setChipSelections({})
    setVariantText('')
    setBrand('')
    setRetailPriceInput('')
    setWholesalePriceInput('')
    setWholesaleNote('')
    setFormError('')
  }

  const handleSubmit = (e) => {
    e?.preventDefault()
    if (!activeShop) {
      setFormError('ဆိုင်အမည်ကို အရင်ရွေးပါ (သို့) အသစ်ထည့်ပါ။')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    if (selectedItem.id === 'other' && !customItemName.trim()) {
      setFormError('ပစ္စည်းအမည် ထည့်ပေးပါ။')
      return
    }

    const rPrice = parseInt(String(retailPriceInput).replace(/\D/g, ''), 10) || 0
    const wPrice = parseInt(String(wholesalePriceInput).replace(/\D/g, ''), 10) || 0

    if (priceType === 'retail' && rPrice <= 0) {
      setFormError('လက်လီဈေးနှုန်း (MMK) ထည့်ပေးပါ။')
      priceInputRef.current?.focus()
      return
    }
    if (priceType === 'wholesale' && wPrice <= 0) {
      setFormError('လက်ကားဈေးနှုန်း (MMK) ထည့်ပေးပါ။')
      priceInputRef.current?.focus()
      return
    }
    if (priceType === 'both' && rPrice <= 0 && wPrice <= 0) {
      setFormError('လက်လီ သို့မဟုတ် လက်ကား ဈေးနှုန်း အနည်းဆုံး ၁ ခု ထည့်ပေးပါ။')
      priceInputRef.current?.focus()
      return
    }

    const finalRetail = priceType === 'wholesale' ? 0 : rPrice
    const finalWholesale = priceType === 'retail' ? 0 : wPrice
    const primaryPrice = finalRetail > 0 ? finalRetail : finalWholesale
    const resolvedType =
      finalRetail > 0 && finalWholesale > 0
        ? 'both'
        : finalWholesale > 0
        ? 'wholesale'
        : 'retail'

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
      price: primaryPrice,
      priceType: resolvedType,
      retailPrice: finalRetail,
      wholesalePrice: finalWholesale,
      wholesaleNote: resolvedType === 'retail' ? '' : wholesaleNote.trim(),
      unit,
      packNote: packNote.trim(),
      velocity,
      hasPhoto,
      notes: notes.trim(),
      date: activeDate,
    }

    onSaveEntry(payload)
    setFormError('')
    setRetailPriceInput('')
    setWholesalePriceInput('')
    setWholesaleNote('')
    setNotes('')
    setHasPhoto(false)
    setShowNoteSection(false)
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

  const parsedRetail = parseInt(String(retailPriceInput).replace(/\D/g, ''), 10) || 0
  const parsedWholesale = parseInt(String(wholesalePriceInput).replace(/\D/g, ''), 10) || 0
  const SelectedIcon = ICON_MAP[selectedItem.icon] || Package

  return (
    <div className="space-y-3.5 pb-28">
      {/* EDITING BANNER */}
      {editingEntry && (
        <div className="bg-[#FFF0EA] border-2 border-[#F54E00] rounded-lg p-3 flex items-center justify-between gap-2 shadow-brutal-sm">
          <div className="text-xs sm:text-sm">
            <span className="font-mono font-bold text-[#F54E00] mr-2">EDITING:</span>
            <span className="font-bold">
              {editingEntry.itemShort} · {editingEntry.variant}
            </span>
          </div>
          <button
            type="button"
            onClick={onCancelEdit}
            className="btn-tactile px-3 py-1.5 bg-[#FAFBF8] rounded text-xs font-bold shrink-0"
          >
            Cancel
          </button>
        </div>
      )}

      {/* COMPACT SHOP BAR */}
      {shops.length === 0 ? (
        <section className="window-card rounded-lg p-4 space-y-3">
          <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#F54E00]">
            <Store className="w-4 h-4" />
            <span>STEP 1 — ဆိုင်အမည် အရင်ထည့်ပါ</span>
          </div>
          <form onSubmit={handleInlineShopSubmit} className="space-y-2.5">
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
              placeholder="မြို့နယ် / Area (Optional)"
              className="w-full px-3.5 py-2.5 bg-[#F5F6F0] border-[1.5px] border-[#23251D] rounded-md focus:outline-none focus:border-[#F54E00]"
            />
            <button
              type="submit"
              className="btn-tactile-lg w-full py-3.5 bg-[#F54E00] text-white font-bold text-sm rounded-md flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>ဆိုင်ထည့်ပြီး စမှတ်မယ်</span>
            </button>
          </form>
        </section>
      ) : (
        <section className="window-card rounded-lg overflow-hidden">
          <div className="px-3.5 py-2.5 bg-[#FAFBF8] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowShopSwitcher((v) => !v)}
              className="flex items-center gap-2 min-w-0 text-left flex-1"
            >
              <div className="w-8 h-8 rounded bg-[#FFF0EA] border border-[#23251D] flex items-center justify-center shrink-0">
                <Store className="w-4 h-4 text-[#F54E00]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <span className="font-bold text-sm truncate">
                    {activeShop?.name || 'Select Shop'}
                  </span>
                  <ChevronDown className="w-4 h-4 text-[#525647] shrink-0" />
                </div>
                <div className="text-[11px] font-mono text-[#525647] truncate">
                  {activeShop?.area ? `${activeShop.area} · ` : ''}
                  {shopEntries.length} logged · {activeDate}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenAddShop}
              className="btn-tactile px-3 py-2 bg-[#FFF0EA] text-[#D94500] border-[#F54E00] rounded-md text-xs font-bold flex items-center gap-1 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>ဆိုင်သစ်</span>
            </button>
          </div>

          {showShopSwitcher && (
            <div className="p-3 bg-[#F5F6F0] border-t border-[#23251D] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold text-[#525647]">
                  SWITCH SHOP ({shops.length})
                </span>
                <input
                  type="date"
                  value={activeDate}
                  onChange={(e) => onChangeDate(e.target.value)}
                  className="bg-[#FAFBF8] border border-[#23251D] rounded px-2 py-0.5 text-[11px] font-mono font-semibold"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {shops.map((shop) => {
                  const isSelected = shop.id === activeShopId
                  const count = entries.filter((e) => e.shopId === shop.id).length
                  return (
                    <button
                      key={shop.id}
                      type="button"
                      onClick={() => {
                        onSelectShop(shop.id)
                        setShowShopSwitcher(false)
                      }}
                      className={`btn-tactile px-3 py-2 rounded-md text-xs font-bold flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-[#23251D] text-white shadow-none translate-x-[1px] translate-y-[1px]'
                          : 'bg-[#FAFBF8] text-[#23251D]'
                      }`}
                    >
                      <span>{shop.name}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded font-mono text-[10px] ${
                          isSelected ? 'bg-[#F54E00] text-white' : 'bg-[#E5E6DE]'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* STEP A: PRODUCT PICKER GRID */}
      {activeShop && isPickingProduct && (
        <section className="window-card rounded-lg overflow-hidden">
          <div className="bg-[#E5E6DE] border-b border-[#23251D] px-3.5 py-2.5 flex items-center justify-between">
            <span className="font-mono text-xs font-bold">
              ဘယ်ပစ္စည်း ဈေးမှတ်မလဲ? (TAP PRODUCT)
            </span>
          </div>

          <div className="p-3.5 grid grid-cols-2 gap-2.5">
            {ITEM_PRESETS.map((item) => {
              const Icon = ICON_MAP[item.icon] || Package
              const shopItemCount = itemCountsAtShop[item.id] || 0
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleChooseProduct(item)}
                  className="btn-tactile p-3.5 rounded-lg bg-[#FAFBF8] hover:bg-[#FFF0EA] text-left min-h-[78px] flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between w-full">
                    <Icon className="w-5 h-5 text-[#F54E00]" />
                    {shopItemCount > 0 && (
                      <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#E8F2EC] text-[#2E5A44] border border-[#2E5A44]">
                        {shopItemCount}
                      </span>
                    )}
                  </div>
                  <div className="mt-2">
                    <div className="font-bold text-base leading-tight">{item.nameEn}</div>
                    <div className="text-xs text-[#525647] mt-0.5">{item.nameMy}</div>
                  </div>
                </button>
              )
            })}
          </div>
        </section>
      )}

      {/* STEP B: FOCUSED SINGLE-FORM ENTRY FOR CHOSEN PRODUCT */}
      {activeShop && !isPickingProduct && (
        <>
          {/* Selected Product Bar */}
          <div className="bg-[#23251D] text-white rounded-lg px-3.5 py-2.5 flex items-center justify-between gap-2 shadow-brutal-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              <SelectedIcon className="w-5 h-5 text-[#F54E00] shrink-0" />
              <div className="min-w-0">
                <div className="font-bold text-sm sm:text-base truncate">
                  {selectedItem.nameEn}{' '}
                  <span className="font-normal text-xs text-[#E5E6DE]">
                    ({selectedItem.nameMy})
                  </span>
                </div>
              </div>
            </div>

            {!editingEntry && (
              <button
                type="button"
                onClick={() => setIsPickingProduct(true)}
                className="px-3 py-1.5 bg-[#FAFBF8] text-[#23251D] rounded font-bold text-xs flex items-center gap-1 shrink-0 hover:bg-[#FFF0EA]"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#F54E00]" />
                <span>ပစ္စည်းပြောင်း</span>
              </button>
            )}
          </div>

          {/* 1-Tap Quick-Fill Strip (fills the single form below — NO duplicate price box!) */}
          {!editingEntry && itemCombos.length > 0 && (
            <div className="bg-[#FAFBF8] border-[1.5px] border-[#23251D] rounded-lg p-2.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#525647]">
                <Zap className="w-3.5 h-3.5 text-[#F54E00]" />
                <span>SAVED PRESETS (တစ်ချက်နှိပ်ပြီး ဈေးတန်းရိုက်ရန်)</span>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {itemCombos.map((combo) => (
                  <div
                    key={combo.id}
                    className="flex items-center bg-[#F5F6F0] border-[1.5px] border-[#23251D] rounded-md shrink-0 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => handleQuickFillCombo(combo)}
                      className="px-2.5 py-2 text-left hover:bg-[#FFF0EA] transition-colors"
                    >
                      <div className="text-xs font-bold text-[#23251D] whitespace-nowrap">
                        {combo.brand !== '-' ? `${combo.brand} · ` : ''}
                        {combo.variant}
                      </div>
                      <div className="text-[10px] font-mono text-[#525647] whitespace-nowrap">
                        /{combo.unit} {combo.packNote}
                        {combo.lastPrice > 0 ? ` · ${formatMMK(combo.lastPrice)}` : ''}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCombo(combo.id)}
                      className="px-2 py-2 text-[#8D9080] hover:text-[#D94500] border-l border-[#23251D]/20"
                      aria-label="Remove preset"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ONE UNIFIED CLEAN FORM CARD */}
          <form onSubmit={handleSubmit} className="window-card rounded-lg p-3.5 space-y-5">
            {selectedItemId === 'other' && (
              <div>
                <label className="block text-xs font-mono font-bold uppercase text-[#525647] mb-1">
                  Product Name (ပစ္စည်းအမည်) *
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

            {/* 1. BRAND */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono font-bold uppercase text-[#23251D]">
                  1. Brand (တံဆိပ်)
                </span>
                <div className="flex items-center gap-3">
                  {(brand || variantText) && (
                    <button
                      type="button"
                      onClick={handleResetVariantAndBrand}
                      className="text-[11px] font-mono font-bold text-[#525647] flex items-center gap-1 hover:text-[#D94500]"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Reset
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowNewBrand((v) => !v)}
                    className="text-xs font-mono font-bold text-[#F54E00] flex items-center gap-0.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    New Brand
                  </button>
                </div>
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
                    className="flex-1 px-3 py-2.5 bg-[#F5F6F0] border-[1.5px] border-[#23251D] rounded-md font-semibold focus:outline-none focus:border-[#F54E00]"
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
                      {b === '-' ? 'No Brand' : b}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* 2. VARIANT / SIZE / PLY */}
            <div className="pt-3 border-t border-[#23251D]/15 space-y-2.5">
              <span className="block text-xs font-mono font-bold uppercase text-[#23251D]">
                2. Variant / Size / Ply (အမျိုးအစား)
              </span>

              {selectedItem.variantGroups.map((group) => (
                <div key={group.key}>
                  <div className="text-[11px] font-mono text-[#525647] mb-1">{group.label}</div>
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
                          className={`btn-tactile px-3 py-2 rounded-md text-sm font-bold ${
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

              <input
                type="text"
                value={variantText}
                onChange={(e) => setVariantText(e.target.value)}
                placeholder="Variant (button နှိပ်ပါ သို့မဟုတ် ကိုယ်တိုင်ရိုက်ပါ)"
                className="w-full px-3.5 py-2.5 bg-[#F5F6F0] border-[1.5px] border-[#23251D] rounded-md font-semibold text-sm focus:outline-none focus:border-[#F54E00]"
              />
            </div>

            {/* 3. PACKAGE & PRICE (PAIRED TOGETHER + RETAIL/WHOLESALE!) */}
            <div className="pt-3 border-t border-[#23251D]/15 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="text-xs font-mono font-bold uppercase text-[#23251D]">
                  3. Package &amp; Price (ထုပ်ပိုးမှု နှင့် ဈေးနှုန်း)
                </span>
                {(parsedRetail > 0 || parsedWholesale > 0) && (
                  <span className="font-mono text-[11px] font-bold text-[#2E5A44]">
                    {parsedRetail > 0 ? `လက်လီ ${formatMMK(parsedRetail)}` : ''}
                    {parsedRetail > 0 && parsedWholesale > 0 ? ' · ' : ''}
                    {parsedWholesale > 0 ? `လက်ကား ${formatMMK(parsedWholesale)}` : ''} / {unit}
                  </span>
                )}
              </div>

              {/* Retail / Wholesale / Both Toggle */}
              <div className="grid grid-cols-3 gap-1.5">
                {PRICE_TYPES.map((pt) => {
                  const isActive = priceType === pt.id
                  return (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() => setPriceType(pt.id)}
                      className={`btn-tactile py-2 px-2 rounded-md text-center ${
                        isActive
                          ? 'bg-[#F54E00] text-white shadow-none translate-x-[1px] translate-y-[1px]'
                          : 'bg-[#FAFBF8] text-[#23251D] hover:bg-[#FFF0EA]'
                      }`}
                    >
                      <div className="text-xs font-bold leading-tight">{pt.labelMy}</div>
                      <div
                        className={`text-[10px] font-mono leading-tight ${
                          isActive ? 'text-white/90' : 'text-[#525647]'
                        }`}
                      >
                        {pt.labelEn}
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Big Package / Unit Buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {selectedItem.packages.map((pkg, idx) => {
                  const isSelected =
                    !isCustomPackage &&
                    unit === pkg.unit &&
                    (packNote || '') === (pkg.packNote || '')
                  return (
                    <button
                      key={`${pkg.unit}-${pkg.packNote}-${idx}`}
                      type="button"
                      onClick={() => handleSelectPackage(pkg)}
                      className={`btn-tactile py-2.5 px-3 rounded-md text-left ${
                        isSelected
                          ? 'bg-[#23251D] text-white shadow-none translate-x-[1px] translate-y-[1px]'
                          : 'bg-[#F5F6F0] text-[#23251D] hover:bg-[#FFF0EA]'
                      }`}
                    >
                      <div className="font-mono font-bold text-sm leading-tight">{pkg.label}</div>
                      {pkg.sub && (
                        <div
                          className={`text-[11px] font-mono ${
                            isSelected ? 'text-[#E5E6DE]' : 'text-[#525647]'
                          }`}
                        >
                          {pkg.sub}
                        </div>
                      )}
                    </button>
                  )
                })}

                <button
                  type="button"
                  onClick={() => setIsCustomPackage((v) => !v)}
                  className={`btn-tactile py-2.5 px-3 rounded-md text-left ${
                    isCustomPackage || !matchesPresetPackage
                      ? 'bg-[#23251D] text-white shadow-none translate-x-[1px] translate-y-[1px]'
                      : 'bg-[#FAFBF8] text-[#525647] hover:bg-[#FFF0EA]'
                  }`}
                >
                  <div className="font-mono font-bold text-sm leading-tight">Custom</div>
                  <div className="text-[11px] font-mono opacity-80">အခြား Unit</div>
                </button>
              </div>

              {/* Custom Package Fields (only if Custom selected) */}
              {(isCustomPackage || !matchesPresetPackage) && (
                <div className="grid grid-cols-2 gap-2 bg-[#F5F6F0] border border-[#23251D] rounded-md p-2.5">
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-[#525647] mb-1">
                      UNIT
                    </label>
                    <select
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      className="w-full px-2.5 py-2 bg-white border border-[#23251D] rounded font-mono text-sm font-bold"
                    >
                      <option value="box">box (ဘူး)</option>
                      <option value="pack">pack (ထုပ်)</option>
                      <option value="roll">roll (လိပ်)</option>
                      <option value="doz">doz (ဒါဇင်)</option>
                      <option value="pc">pc (ခု)</option>
                      <option value="pair">pair (စုံ)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-[#525647] mb-1">
                      QTY IN PACK (OPTIONAL)
                    </label>
                    <input
                      type="text"
                      value={packNote}
                      onChange={(e) => setPackNote(e.target.value)}
                      placeholder="e.g. (20pcs)"
                      className="w-full px-2.5 py-2 bg-white border border-[#23251D] rounded font-mono text-sm"
                    />
                  </div>
                </div>
              )}

              {/* Price Input(s) */}
              {priceType !== 'both' ? (
                <div>
                  <label className="block text-[11px] font-mono font-bold text-[#525647] mb-1">
                    {priceType === 'wholesale'
                      ? 'လက်ကားဈေး (Wholesale MMK)'
                      : 'လက်လီဈေး (Retail MMK)'}
                  </label>
                  <div className="relative">
                    <input
                      ref={priceInputRef}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={priceType === 'wholesale' ? wholesalePriceInput : retailPriceInput}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '')
                        if (priceType === 'wholesale') {
                          setWholesalePriceInput(val)
                        } else {
                          setRetailPriceInput(val)
                        }
                      }}
                      placeholder="ဈေးနှုန်း (ဥပမာ 25000)"
                      className="w-full px-4 py-3.5 pr-20 bg-[#FAFBF8] border-2 border-[#23251D] rounded-md font-mono text-2xl font-bold text-[#23251D] focus:outline-none focus:border-[#F54E00]"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs font-bold px-2 py-1 bg-[#E5E6DE] border border-[#23251D] rounded">
                      MMK
                    </span>
                  </div>

                  <div className="grid grid-cols-5 gap-1.5 mt-2">
                    <button
                      type="button"
                      onClick={() =>
                        multiplyThousand(
                          priceType === 'wholesale' ? setWholesalePriceInput : setRetailPriceInput
                        )
                      }
                      className="btn-tactile py-2.5 bg-[#FFF0EA] text-[#D94500] border-[#F54E00] rounded font-mono text-xs font-extrabold"
                    >
                      ×000
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        bumpPrice(
                          priceType === 'wholesale' ? setWholesalePriceInput : setRetailPriceInput,
                          500
                        )
                      }
                      className="btn-tactile py-2.5 bg-[#F5F6F0] rounded font-mono text-xs font-bold"
                    >
                      +500
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        bumpPrice(
                          priceType === 'wholesale' ? setWholesalePriceInput : setRetailPriceInput,
                          1000
                        )
                      }
                      className="btn-tactile py-2.5 bg-[#F5F6F0] rounded font-mono text-xs font-bold"
                    >
                      +1k
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        bumpPrice(
                          priceType === 'wholesale' ? setWholesalePriceInput : setRetailPriceInput,
                          5000
                        )
                      }
                      className="btn-tactile py-2.5 bg-[#F5F6F0] rounded font-mono text-xs font-bold"
                    >
                      +5k
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (priceType === 'wholesale') {
                          setWholesalePriceInput('')
                        } else {
                          setRetailPriceInput('')
                        }
                      }}
                      className="btn-tactile py-2.5 bg-[#E5E6DE] rounded font-mono text-xs font-bold text-[#525647]"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {/* Retail Row */}
                  <div className="bg-[#F5F6F0] border-[1.5px] border-[#23251D] rounded-md p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#23251D]">
                        🏷️ လက်လီဈေး (Retail)
                      </span>
                      {parsedRetail > 0 && (
                        <span className="font-mono text-xs font-bold text-[#2E5A44]">
                          {formatMMK(parsedRetail)} MMK
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        ref={priceInputRef}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={retailPriceInput}
                        onChange={(e) => setRetailPriceInput(e.target.value.replace(/\D/g, ''))}
                        placeholder="လက်လီဈေး..."
                        className="flex-1 min-w-0 px-3 py-2.5 bg-white border-[1.5px] border-[#23251D] rounded font-mono text-xl font-bold focus:outline-none focus:border-[#F54E00]"
                      />
                      <button
                        type="button"
                        onClick={() => multiplyThousand(setRetailPriceInput)}
                        className="btn-tactile px-3 py-2.5 bg-[#FFF0EA] text-[#D94500] border-[#F54E00] rounded font-mono text-xs font-extrabold shrink-0"
                      >
                        ×000
                      </button>
                      {retailPriceInput && (
                        <button
                          type="button"
                          onClick={() => setRetailPriceInput('')}
                          className="btn-tactile px-2.5 py-2.5 bg-[#E5E6DE] rounded font-mono text-xs font-bold shrink-0"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Wholesale Row */}
                  <div className="bg-[#FFF0EA]/60 border-[1.5px] border-[#F54E00] rounded-md p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#D94500]">
                        📦 လက်ကားဈေး (Wholesale)
                      </span>
                      {parsedWholesale > 0 && (
                        <span className="font-mono text-xs font-bold text-[#D94500]">
                          {formatMMK(parsedWholesale)} MMK
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={wholesalePriceInput}
                        onChange={(e) => setWholesalePriceInput(e.target.value.replace(/\D/g, ''))}
                        placeholder="လက်ကားဈေး..."
                        className="flex-1 min-w-0 px-3 py-2.5 bg-white border-[1.5px] border-[#23251D] rounded font-mono text-xl font-bold focus:outline-none focus:border-[#F54E00]"
                      />
                      <button
                        type="button"
                        onClick={() => multiplyThousand(setWholesalePriceInput)}
                        className="btn-tactile px-3 py-2.5 bg-[#FFF0EA] text-[#D94500] border-[#F54E00] rounded font-mono text-xs font-extrabold shrink-0"
                      >
                        ×000
                      </button>
                      {wholesalePriceInput && (
                        <button
                          type="button"
                          onClick={() => setWholesalePriceInput('')}
                          className="btn-tactile px-2.5 py-2.5 bg-[#E5E6DE] rounded font-mono text-xs font-bold shrink-0"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Wholesale Condition / MOQ (shown for Wholesale or Both) */}
              {priceType !== 'retail' && (
                <div className="bg-[#F5F6F0] border border-[#23251D]/30 rounded-md p-2.5 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-mono font-bold text-[#525647] mr-1">
                      လက်ကားအရေအတွက်:
                    </span>
                    {WHOLESALE_MOQ_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() =>
                          setWholesaleNote(wholesaleNote === chip ? '' : chip)
                        }
                        className={`px-2 py-1 rounded border border-[#23251D] font-mono text-[11px] font-bold ${
                          wholesaleNote === chip
                            ? 'bg-[#23251D] text-white'
                            : 'bg-white text-[#23251D]'
                        }`}
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={wholesaleNote}
                    onChange={(e) => setWholesaleNote(e.target.value)}
                    placeholder="ဥပမာ - 10 boxes+ / 1 doz+ ယူရင်"
                    className="w-full px-3 py-2 bg-white border border-[#23251D] rounded text-xs focus:outline-none focus:border-[#F54E00]"
                  />
                </div>
              )}
            </div>

            {/* 4. SALES VELOCITY & OPTIONAL NOTE */}
            <div className="pt-3 border-t border-[#23251D]/15 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase text-[#23251D]">
                  4. Sales Speed (အရောင်းသွက်မှု)
                </span>
                <button
                  type="button"
                  onClick={() => setShowNoteSection((v) => !v)}
                  className="text-xs font-mono font-bold text-[#525647] hover:text-[#F54E00]"
                >
                  {showNoteSection ? '− Hide Note' : '+ Note / Photo'}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {VELOCITY_OPTIONS.map((v) => {
                  const isSelected = velocity === v.id
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVelocity(v.id)}
                      className={`btn-tactile py-2.5 px-2 rounded-md flex items-center justify-center gap-1.5 ${
                        isSelected
                          ? `${v.activeClass} shadow-none translate-x-[1px] translate-y-[1px]`
                          : 'bg-[#F5F6F0] text-[#23251D]'
                      }`}
                    >
                      <span>{v.emoji}</span>
                      <span className="font-bold text-sm">{v.labelEn}</span>
                    </button>
                  )
                })}
              </div>

              {showNoteSection && (
                <div className="pt-2 space-y-2 bg-[#F5F6F0] border border-[#23251D]/30 rounded-md p-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setHasPhoto((v) => !v)}
                      className={`px-2.5 py-1 rounded border border-[#23251D] text-xs font-bold flex items-center gap-1 ${
                        hasPhoto ? 'bg-[#2E5A44] text-white' : 'bg-[#FAFBF8] text-[#23251D]'
                      }`}
                    >
                      <Camera className="w-3.5 h-3.5" />
                      {hasPhoto ? 'Photo ✓' : 'Photo'}
                    </button>
                    {QUICK_NOTE_CHIPS.map((chip) => {
                      const isUsed = notes.includes(chip)
                      return (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => handleToggleQuickNote(chip)}
                          className={`px-2.5 py-1 rounded border border-[#23251D] text-xs font-semibold ${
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
                    placeholder="မှတ်ချက်..."
                    className="w-full px-3 py-2 bg-white border border-[#23251D] rounded text-sm focus:outline-none focus:border-[#F54E00]"
                  />
                </div>
              )}
            </div>

            {formError && (
              <div className="bg-[#FFE4D8] border-2 border-[#F54E00] rounded-md p-2.5 text-xs font-bold text-[#D94500]">
                ⚠ {formError}
              </div>
            )}

            {/* ONE BIG CLEAR SAVE BUTTON */}
            <button
              type="submit"
              className="btn-tactile-lg w-full py-4 px-4 bg-[#F54E00] hover:bg-[#D94500] text-white rounded-lg font-bold text-base flex items-center justify-center gap-2"
            >
              <Check className="w-5 h-5" />
              <span>{editingEntry ? 'UPDATE ENTRY (ပြင်ဆင်သိမ်းမယ်)' : 'SAVE ENTRY (သိမ်းမယ်)'}</span>
            </button>
          </form>
        </>
      )}

      {/* LOGGED ITEMS AT ACTIVE SHOP */}
      {activeShop && (isPickingProduct ? shopEntries : currentProductEntriesAtShop).length > 0 && (
        <section className="window-card rounded-lg overflow-hidden">
          <div className="bg-[#E5E6DE] border-b border-[#23251D] px-3.5 py-2 flex items-center justify-between">
            <span className="font-mono text-xs font-bold">
              {isPickingProduct
                ? `LOGGED AT ${activeShop.name.toUpperCase()} (${shopEntries.length})`
                : `${selectedItem.shortName.toUpperCase()} AT ${activeShop.name.toUpperCase()} (${currentProductEntriesAtShop.length})`}
            </span>
            <button
              type="button"
              onClick={() =>
                onCopyText(
                  (isPickingProduct ? shopEntries : currentProductEntriesAtShop)
                    .map((e) => formatShortCode(e))
                    .join('\n'),
                  'Short codes copied!'
                )
              }
              className="btn-tactile px-2 py-1 bg-[#FAFBF8] rounded font-mono text-[11px] font-bold flex items-center gap-1"
            >
              <Copy className="w-3 h-3 text-[#F54E00]" />
              Copy
            </button>
          </div>

          <div className="divide-y divide-[#23251D]/30">
            {(isPickingProduct ? shopEntries : currentProductEntriesAtShop).map((entry) => {
              const { retail, wholesale, wholesaleNote: wsNote } = getEntryPrices(entry)
              return (
                <div key={entry.id} className="p-3 bg-[#FAFBF8] flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {isPickingProduct && (
                        <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 bg-[#23251D] text-white rounded">
                          {entry.itemShort}
                        </span>
                      )}
                      <span className="font-bold text-sm">{entry.variant}</span>
                      <span className="font-mono text-xs px-1.5 py-0.5 bg-[#F5F6F0] border border-[#23251D] rounded">
                        {entry.brand}
                      </span>
                    </div>
                    <div className="font-mono text-xs font-bold mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      {retail > 0 && (
                        <span className="text-[#23251D]">
                          လက်လီ: <span className="text-[#F54E00]">{formatMMK(retail)}</span>
                        </span>
                      )}
                      {wholesale > 0 && (
                        <span className="text-[#2E5A44]">
                          လက်ကား: {formatMMK(wholesale)}
                          {wsNote ? ` (${wsNote})` : ''}
                        </span>
                      )}
                      <span className="text-[#525647] font-normal">
                        /{entry.unit} {entry.packNote} ·{' '}
                        {entry.velocity === 'Fast' ? '🔥Fast' : entry.velocity}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        handleQuickFillCombo(entry)
                        setIsPickingProduct(false)
                      }}
                      className="btn-tactile p-2 bg-[#FFF0EA] text-[#D94500] rounded"
                      title="Use again"
                    >
                      <CopyPlus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartEdit(entry)}
                      className="btn-tactile p-2 bg-[#F5F6F0] rounded"
                      title="Edit"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      className="btn-tactile p-2 bg-[#FFE4D8] text-[#D94500] rounded"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
