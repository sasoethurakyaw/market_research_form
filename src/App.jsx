import { useState, useEffect, useCallback } from 'react'
import { CheckCircle2, Copy, X } from 'lucide-react'
import TopBar from './components/TopBar'
import BottomNav from './components/BottomNav'
import QuickEntryView from './components/QuickEntryView'
import LogSheetView from './components/LogSheetView'
import ShopsExportView from './components/ShopsExportView'
import GuideModal from './components/GuideModal'
import ShopModal from './components/ShopModal'
import { SAMPLE_SHOPS, SAMPLE_ENTRIES } from './data/presets'
import {
  loadInitialState,
  persistShops,
  persistEntries,
  persistActiveShopId,
  persistCustomBrands,
  persistSavedCombos,
  comboSignature,
  deriveCombosFromEntries,
  getEntryPrices,
  getTodayDate,
  formatShortCode,
} from './utils/storage'

export default function App() {
  const [initial] = useState(() => loadInitialState())

  const [shops, setShops] = useState(initial.shops)
  const [entries, setEntries] = useState(initial.entries)
  const [activeShopId, setActiveShopId] = useState(() => {
    if (initial.activeShopId && initial.shops.some((s) => s.id === initial.activeShopId)) {
      return initial.activeShopId
    }
    return initial.shops[0]?.id || ''
  })
  const [customBrands, setCustomBrands] = useState(initial.customBrands)
  const [savedCombos, setSavedCombos] = useState(initial.savedCombos)
  const [activeDate, setActiveDate] = useState(getTodayDate)

  const [activeTab, setActiveTab] = useState('entry')
  const [isGuideOpen, setIsGuideOpen] = useState(false)
  const [shopModalState, setShopModalState] = useState({ open: false, shop: null })
  const [editingEntry, setEditingEntry] = useState(null)

  const [toast, setToast] = useState(null)

  // Sync to localStorage
  useEffect(() => {
    persistShops(shops)
  }, [shops])

  useEffect(() => {
    persistEntries(entries)
  }, [entries])

  useEffect(() => {
    persistActiveShopId(activeShopId)
  }, [activeShopId])

  useEffect(() => {
    persistCustomBrands(customBrands)
  }, [customBrands])

  useEffect(() => {
    persistSavedCombos(savedCombos)
  }, [savedCombos])

  const showToast = useCallback((title, detail = '', copyPayload = '') => {
    setToast({ id: Date.now(), title, detail, copyPayload })
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 4200)
    return () => clearTimeout(timer)
  }, [toast])

  const handleCopyText = useCallback(
    async (text, label = 'Copied!') => {
      try {
        await navigator.clipboard.writeText(text)
        showToast(label, text.split('\n')[0])
      } catch {
        // Fallback for non-HTTPS or restricted clipboard
        const ta = document.createElement('textarea')
        ta.value = text
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        document.body.removeChild(ta)
        showToast(label, text.split('\n')[0])
      }
    },
    [showToast]
  )

  const handleSaveShop = ({ id, name, area, note }) => {
    if (id) {
      setShops((prev) =>
        prev.map((s) => (s.id === id ? { ...s, name, area, note } : s))
      )
      // Also update shopName/area on existing entries for consistency
      setEntries((prev) =>
        prev.map((e) => (e.shopId === id ? { ...e, shopName: name, area } : e))
      )
      showToast('Shop updated!', name)
    } else {
      const newShop = {
        id: `shop-${Date.now()}`,
        name,
        area,
        note,
        createdAt: new Date().toISOString(),
      }
      setShops((prev) => [newShop, ...prev])
      setActiveShopId(newShop.id)
      showToast('New shop added!', name)
    }
  }

  const handleDeleteShop = (shopId) => {
    const target = shops.find((s) => s.id === shopId)
    const remaining = shops.filter((s) => s.id !== shopId)
    setShops(remaining)
    if (activeShopId === shopId) {
      setActiveShopId(remaining[0]?.id || '')
    }
    showToast('Shop removed', target?.name || '')
  }

  const handleAddCustomBrand = (brandName) => {
    const trimmed = brandName.trim()
    if (!trimmed) return
    setCustomBrands((prev) => {
      if (prev.some((b) => b.toLowerCase() === trimmed.toLowerCase())) return prev
      return [trimmed, ...prev]
    })
  }

  const upsertSavedCombo = useCallback((comboInput, { notify = false } = {}) => {
    const clean = {
      itemId: comboInput.itemId || 'other',
      itemShort: comboInput.itemShort || comboInput.itemName || 'Other',
      itemName: comboInput.itemName || comboInput.itemShort || 'Other',
      variant: (comboInput.variant || '-').trim() || '-',
      brand: (comboInput.brand || '-').trim() || '-',
      unit: comboInput.unit || 'box',
      packNote: (comboInput.packNote || '').trim(),
      priceType: comboInput.priceType || 'retail',
      wholesaleNote: (comboInput.wholesaleNote || '').trim(),
      velocity: comboInput.velocity || 'Fast',
      lastPrice: comboInput.price || comboInput.lastPrice || 0,
    }
    const sig = comboSignature(clean)
    setSavedCombos((prev) => {
      const idx = prev.findIndex((c) => comboSignature(c) === sig)
      if (idx >= 0) {
        const existing = prev[idx]
        const updated = {
          ...existing,
          priceType: clean.priceType,
          wholesaleNote: clean.wholesaleNote || existing.wholesaleNote || '',
          velocity: clean.velocity,
          lastPrice: clean.lastPrice > 0 ? clean.lastPrice : existing.lastPrice,
          useCount: (existing.useCount || 1) + 1,
        }
        const next = [...prev]
        next[idx] = updated
        return next
      }
      const created = {
        ...clean,
        id: `combo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        useCount: 1,
      }
      return [created, ...prev]
    })
    if (notify) {
      showToast(
        'Saved Variant & Brand Combo!',
        `${clean.itemShort} · ${clean.variant} · ${clean.brand}`
      )
    }
  }, [showToast])

  const handleDeleteCombo = (comboId) => {
    setSavedCombos((prev) => prev.filter((c) => c.id !== comboId))
    showToast('Combo removed')
  }

  const handleSaveEntry = (payload) => {
    // Remember custom brand & variant+brand combo automatically
    if (payload.brand && payload.brand !== '-') {
      handleAddCustomBrand(payload.brand)
    }
    upsertSavedCombo(payload)

    if (payload.id) {
      const updated = { ...payload, updatedAt: new Date().toISOString() }
      setEntries((prev) => prev.map((e) => (e.id === payload.id ? updated : e)))
      setEditingEntry(null)
      const shortCode = formatShortCode(updated)
      showToast('Updated entry!', shortCode, shortCode)
      return
    }

    // Merge into existing record if same shop + product + variant + brand + package already exists
    const targetSig = `${payload.shopId}||${comboSignature(payload)}`
    const existingIndex = entries.findIndex(
      (e) => `${e.shopId}||${comboSignature(e)}` === targetSig
    )

    if (existingIndex >= 0) {
      const existing = entries[existingIndex]
      const prevPrices = getEntryPrices(existing)
      const nextPrices = getEntryPrices(payload)
      const mergedRetail = nextPrices.retail > 0 ? nextPrices.retail : prevPrices.retail
      const mergedWholesale =
        nextPrices.wholesale > 0 ? nextPrices.wholesale : prevPrices.wholesale
      const mergedWsNote = nextPrices.wholesaleNote || prevPrices.wholesaleNote || ''
      const mergedType =
        mergedRetail > 0 && mergedWholesale > 0
          ? 'both'
          : mergedWholesale > 0
          ? 'wholesale'
          : 'retail'

      const merged = {
        ...existing,
        ...payload,
        id: existing.id,
        createdAt: existing.createdAt,
        updatedAt: new Date().toISOString(),
        retailPrice: mergedRetail,
        wholesalePrice: mergedWholesale,
        wholesaleNote: mergedWsNote,
        priceType: mergedType,
        price: mergedRetail > 0 ? mergedRetail : mergedWholesale,
        notes: payload.notes || existing.notes || '',
        hasPhoto: payload.hasPhoto || existing.hasPhoto || false,
      }

      setEntries((prev) => prev.map((e, i) => (i === existingIndex ? merged : e)))
      const shortCode = formatShortCode(merged)
      showToast('Updated existing product record!', shortCode, shortCode)
    } else {
      const created = {
        ...payload,
        id: `entry-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
      }
      setEntries((prev) => [created, ...prev])
      const shortCode = formatShortCode(created)
      showToast('Saved to Local Storage!', shortCode, shortCode)
    }
  }

  const handleDeleteEntry = (entryId) => {
    setEntries((prev) => prev.filter((e) => e.id !== entryId))
    if (editingEntry?.id === entryId) {
      setEditingEntry(null)
    }
    showToast('Entry deleted')
  }

  const handleStartEditEntry = (entry) => {
    if (entry.shopId && shops.some((s) => s.id === entry.shopId)) {
      setActiveShopId(entry.shopId)
    }
    setEditingEntry(entry)
    setActiveTab('entry')
  }

  const handleLoadSampleData = () => {
    setShops((prev) => {
      const existingIds = new Set(prev.map((s) => s.id))
      const toAdd = SAMPLE_SHOPS.filter((s) => !existingIds.has(s.id))
      return [...prev, ...toAdd]
    })
    setEntries((prev) => {
      const existingIds = new Set(prev.map((e) => e.id))
      const toAdd = SAMPLE_ENTRIES.filter((e) => !existingIds.has(e.id))
      return [...toAdd, ...prev]
    })
    setSavedCombos((prev) => {
      const existingSigs = new Set(prev.map((c) => comboSignature(c)))
      const derived = deriveCombosFromEntries(SAMPLE_ENTRIES).filter(
        (c) => !existingSigs.has(comboSignature(c))
      )
      return [...prev, ...derived]
    })
    setActiveShopId((curr) => curr || SAMPLE_SHOPS[0].id)
    showToast('Loaded sample data!', '7 items across 4 shops from reference doc')
  }

  const handleImportBackup = (parsed) => {
    if (!parsed || !Array.isArray(parsed.entries) || !Array.isArray(parsed.shops)) {
      alert('Backup format not recognized.')
      return
    }
    setShops(parsed.shops)
    setEntries(parsed.entries)
    if (Array.isArray(parsed.customBrands)) {
      setCustomBrands(parsed.customBrands)
    }
    if (Array.isArray(parsed.savedCombos)) {
      setSavedCombos(parsed.savedCombos)
    } else {
      setSavedCombos(deriveCombosFromEntries(parsed.entries))
    }
    setActiveShopId(parsed.shops[0]?.id || '')
    showToast('Backup restored!', `${parsed.entries.length} logs loaded`)
  }

  const handleClearAllData = () => {
    setShops([])
    setEntries([])
    setSavedCombos([])
    setActiveShopId('')
    setEditingEntry(null)
    showToast('All local data cleared')
  }

  const activeShop = shops.find((s) => s.id === activeShopId) || null

  return (
    <div className="min-h-screen relative bg-[#EEEFE9] text-[#23251D]">
      {/* Parchment Grid Background matching sasoethurakyaw.vercel.app */}
      <div className="fixed inset-0 pointer-events-none bg-parchment-grid opacity-70" />

      <div className="relative z-10 flex flex-col min-h-screen">
        <TopBar
          totalEntries={entries.length}
          activeShop={activeShop}
          onOpenGuide={() => setIsGuideOpen(true)}
          onGoEntry={() => setActiveTab('entry')}
        />

        {/* Toast Notification */}
        {toast && (
          <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md">
            <div className="bg-[#23251D] text-white border-2 border-[#23251D] shadow-brutal-accent rounded-lg p-3 flex items-start justify-between gap-2.5">
              <div className="flex items-start gap-2 min-w-0">
                <CheckCircle2 className="w-4 h-4 text-[#27C93F] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="font-mono text-xs font-bold text-[#FFBD2E]">{toast.title}</div>
                  {toast.detail && (
                    <div className="font-mono text-[11px] text-[#E5E6DE] truncate mt-0.5">
                      {toast.detail}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {toast.copyPayload && (
                  <button
                    type="button"
                    onClick={() => handleCopyText(toast.copyPayload, 'Short code copied!')}
                    className="px-2 py-1 bg-[#F54E00] text-white rounded font-mono text-[11px] font-bold flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" />
                    Copy
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setToast(null)}
                  className="p-1 text-[#8D9080] hover:text-white"
                  aria-label="Dismiss"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        <main className="flex-1 w-full max-w-3xl mx-auto px-3 sm:px-5 pt-4">
          {activeTab === 'entry' && (
            <QuickEntryView
              shops={shops}
              activeShopId={activeShopId}
              onSelectShop={setActiveShopId}
              onOpenAddShop={() => setShopModalState({ open: true, shop: null })}
              onQuickCreateShop={handleSaveShop}
              activeDate={activeDate}
              onChangeDate={setActiveDate}
              entries={entries}
              customBrands={customBrands}
              savedCombos={savedCombos}
              onSaveCombo={(combo) => upsertSavedCombo(combo, { notify: true })}
              onDeleteCombo={handleDeleteCombo}
              onAddCustomBrand={handleAddCustomBrand}
              onSaveEntry={handleSaveEntry}
              editingEntry={editingEntry}
              onCancelEdit={() => setEditingEntry(null)}
              onStartEdit={handleStartEditEntry}
              onDeleteEntry={handleDeleteEntry}
              onCopyText={handleCopyText}
            />
          )}

          {activeTab === 'logs' && (
            <LogSheetView
              entries={entries}
              shops={shops}
              onEditEntry={handleStartEditEntry}
              onDeleteEntry={handleDeleteEntry}
              onCopyText={handleCopyText}
            />
          )}

          {activeTab === 'shops' && (
            <ShopsExportView
              shops={shops}
              entries={entries}
              customBrands={customBrands}
              savedCombos={savedCombos}
              onOpenAddShop={() => setShopModalState({ open: true, shop: null })}
              onEditShop={(shop) => setShopModalState({ open: true, shop })}
              onDeleteShop={handleDeleteShop}
              onGoLogShop={(shopId) => {
                setActiveShopId(shopId)
                setActiveTab('entry')
              }}
              onCopyText={handleCopyText}
              onLoadSampleData={handleLoadSampleData}
              onImportBackup={handleImportBackup}
              onClearAllData={handleClearAllData}
            />
          )}
        </main>

        <BottomNav
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          entryCount={entries.length}
          shopCount={shops.length}
        />

        <GuideModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />

        <ShopModal
          isOpen={shopModalState.open}
          initialShop={shopModalState.shop}
          defaultArea={activeShop?.area || ''}
          onClose={() => setShopModalState({ open: false, shop: null })}
          onSaveShop={handleSaveShop}
        />
      </div>
    </div>
  )
}
