const STORAGE_KEYS = {
  SHOPS: 'field_os_shops_v1',
  ENTRIES: 'field_os_entries_v1',
  ACTIVE_SHOP_ID: 'field_os_active_shop_v1',
  AREA: 'field_os_active_area_v1',
  CUSTOM_BRANDS: 'field_os_custom_brands_v1',
  SAVED_COMBOS: 'field_os_saved_combos_v1',
}

export function getTodayDate() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function safeReadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function safeWriteJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function loadInitialState() {
  const entries = safeReadJSON(STORAGE_KEYS.ENTRIES, [])
  const savedCombos = safeReadJSON(STORAGE_KEYS.SAVED_COMBOS, null)
  return {
    shops: safeReadJSON(STORAGE_KEYS.SHOPS, []),
    entries,
    activeShopId: safeReadJSON(STORAGE_KEYS.ACTIVE_SHOP_ID, ''),
    activeArea: safeReadJSON(STORAGE_KEYS.AREA, ''),
    customBrands: safeReadJSON(STORAGE_KEYS.CUSTOM_BRANDS, []),
    savedCombos: Array.isArray(savedCombos) ? savedCombos : deriveCombosFromEntries(entries),
  }
}

export function comboSignature(c) {
  return [
    (c.itemId || '').toLowerCase(),
    (c.itemShort || '').trim().toLowerCase(),
    (c.variant || '-').trim().toLowerCase(),
    (c.brand || '-').trim().toLowerCase(),
    (c.unit || 'box').trim().toLowerCase(),
    (c.packNote || '').trim().toLowerCase(),
  ].join('||')
}

export function deriveCombosFromEntries(entries) {
  const map = new Map()
  for (const e of entries) {
    const combo = {
      id: `combo-${e.itemId || 'other'}-${Math.random().toString(36).slice(2, 8)}`,
      itemId: e.itemId || 'other',
      itemShort: e.itemShort || e.itemName || 'Other',
      itemName: e.itemName || e.itemShort || 'Other',
      variant: e.variant || '-',
      brand: e.brand || '-',
      unit: e.unit || 'box',
      packNote: e.packNote || '',
      velocity: e.velocity || 'Fast',
      lastPrice: e.price || 0,
      useCount: 1,
    }
    const sig = comboSignature(combo)
    if (!map.has(sig)) {
      map.set(sig, combo)
    }
  }
  return Array.from(map.values())
}

export function persistSavedCombos(combos) {
  return safeWriteJSON(STORAGE_KEYS.SAVED_COMBOS, combos)
}

export function persistShops(shops) {
  return safeWriteJSON(STORAGE_KEYS.SHOPS, shops)
}

export function persistEntries(entries) {
  return safeWriteJSON(STORAGE_KEYS.ENTRIES, entries)
}

export function persistActiveShopId(shopId) {
  return safeWriteJSON(STORAGE_KEYS.ACTIVE_SHOP_ID, shopId)
}

export function persistActiveArea(area) {
  return safeWriteJSON(STORAGE_KEYS.AREA, area)
}

export function persistCustomBrands(brands) {
  return safeWriteJSON(STORAGE_KEYS.CUSTOM_BRANDS, brands)
}

export function formatMMK(value) {
  const num = Number(value)
  if (!Number.isFinite(num) || num <= 0) return '0'
  return num.toLocaleString('en-US')
}

export function getEntryPrices(entry) {
  const retail =
    Number(entry.retailPrice) ||
    (entry.priceType !== 'wholesale' ? Number(entry.price) || 0 : 0)
  const wholesale =
    Number(entry.wholesalePrice) ||
    (entry.priceType === 'wholesale' ? Number(entry.price) || 0 : 0)
  const priceType =
    retail > 0 && wholesale > 0
      ? 'both'
      : wholesale > 0
      ? 'wholesale'
      : 'retail'
  const wholesaleNote = entry.wholesaleNote || ''
  return { retail, wholesale, priceType, wholesaleNote }
}

export function formatShortCode(entry) {
  const { retail, wholesale, priceType, wholesaleNote } = getEntryPrices(entry)
  const unitPart = `/ ${entry.unit}${entry.packNote ? ` ${entry.packNote}` : ''}`
  const wsSuffix = wholesaleNote ? ` [${wholesaleNote}]` : ''
  let priceText
  if (priceType === 'both') {
    priceText = `Retail ${formatMMK(retail)} · Wholesale ${formatMMK(wholesale)}${wsSuffix} ${unitPart}`
  } else if (priceType === 'wholesale') {
    priceText = `Wholesale ${formatMMK(wholesale)}${wsSuffix} ${unitPart}`
  } else {
    priceText = `Retail ${formatMMK(retail)} ${unitPart}`
  }
  const velocityText = entry.velocity === 'Fast' ? 'Fast 🔥' : entry.velocity
  return [
    entry.shopName || '-',
    entry.itemShort || entry.itemName || '-',
    entry.variant || '-',
    entry.brand || '-',
    priceText,
    velocityText,
  ].join(' | ')
}

function escapeCSV(val) {
  const str = String(val ?? '')
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function entriesToCSV(entries) {
  const headers = [
    'No',
    'Date',
    'Area',
    'Shop Name',
    'Item',
    'Variant / Size / Ply',
    'Brand',
    'Price Type',
    'Retail Price (MMK)',
    'Wholesale Price (MMK)',
    'Wholesale Condition',
    'Unit',
    'Pack Note',
    'Sales Velocity',
    'Photo/Voucher',
    'Notes',
    'Short Code',
  ]
  const rows = entries.map((e, idx) => {
    const { retail, wholesale, priceType, wholesaleNote } = getEntryPrices(e)
    return [
      idx + 1,
      e.date || '',
      e.area || '',
      e.shopName || '',
      e.itemShort || e.itemName || '',
      e.variant || '',
      e.brand || '',
      priceType,
      retail || '',
      wholesale || '',
      wholesaleNote,
      e.unit || '',
      e.packNote || '',
      e.velocity || '',
      e.hasPhoto ? 'Yes' : 'No',
      e.notes || '',
      formatShortCode(e),
    ]
  })
  const lines = [headers, ...rows].map((row) => row.map(escapeCSV).join(','))
  // UTF-8 BOM so Excel renders Myanmar Unicode cleanly
  return '\uFEFF' + lines.join('\r\n')
}

export function getStorageUsageKB() {
  try {
    let bytes = 0
    for (const k of Object.values(STORAGE_KEYS)) {
      const val = localStorage.getItem(k)
      if (val) bytes += val.length * 2
    }
    return (bytes / 1024).toFixed(1)
  } catch {
    return '0.0'
  }
}

export function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
