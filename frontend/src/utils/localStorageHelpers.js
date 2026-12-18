export function generateLocalId(prefix = 'rec') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function normalizeText(value) {
  return (value || '').trim().toLowerCase().replace(/\s+/g, ' ')
}

export function normalizeUrl(value) {
  return (value || '').trim().toLowerCase().replace(/\/+$/, '')
}

export function isValidHttpUrl(value) {
  const trimmed = (value || '').trim()
  if (!trimmed) return false
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export function saveLocalRecords(storageKey, records) {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(records))
  } catch {
    // Storage may be unavailable or full in restricted environments
  }
  return records
}

export function loadLocalRecords(storageKey, seedFactory) {
  try {
    const raw = window.localStorage.getItem(storageKey)
    if (raw === null) {
      const seed = seedFactory()
      saveLocalRecords(storageKey, seed)
      return seed
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      const seed = seedFactory()
      saveLocalRecords(storageKey, seed)
      return seed
    }
    return parsed
  } catch {
    const seed = seedFactory()
    saveLocalRecords(storageKey, seed)
    return seed
  }
}
