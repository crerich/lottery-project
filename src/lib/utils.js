export const TAU = Math.PI * 2

export function pad2(value) {
  return String(Math.max(0, parseInt(value, 10) || 0)).padStart(2, '0')
}

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

export function clampInt(value, fallback, min, max) {
  const n = parseInt(value, 10)
  if (!Number.isFinite(n)) return fallback
  return clamp(n, min, max)
}

export function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export function cleanText(value, fallback, maxLength) {
  if (value == null) return fallback
  const s = String(value)
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!s) return fallback
  return s.slice(0, maxLength)
}

export function randomInt(max) {
  if (max <= 0) return 0
  const cryptoObj = window.crypto || window.msCrypto
  if (cryptoObj && cryptoObj.getRandomValues) {
    const limit = Math.floor(0x100000000 / max) * max
    const buffer = new Uint32Array(1)
    let value = 0
    do {
      cryptoObj.getRandomValues(buffer)
      value = buffer[0]
    } while (value >= limit)
    return value % max
  }
  return Math.floor(Math.random() * max)
}

export function sampleUnique(items, count) {
  const copy = items.slice()
  const take = Math.min(count, copy.length)
  for (let i = 0; i < take; i += 1) {
    const j = i + randomInt(copy.length - i)
    const temp = copy[i]
    copy[i] = copy[j]
    copy[j] = temp
  }
  return copy.slice(0, take)
}

export function normalizeDate(value) {
  if (typeof value === 'string' || typeof value === 'number') {
    const date = new Date(value)
    if (!Number.isNaN(date.getTime())) return date.toISOString()
  }
  return new Date().toISOString()
}

export function formatDateTime(iso) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return (
    String(date.getMonth() + 1).padStart(2, '0') +
    '月' +
    String(date.getDate()).padStart(2, '0') +
    '日 ' +
    String(date.getHours()).padStart(2, '0') +
    ':' +
    String(date.getMinutes()).padStart(2, '0')
  )
}

export function formatClock(iso) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return (
    String(date.getHours()).padStart(2, '0') +
    ':' +
    String(date.getMinutes()).padStart(2, '0')
  )
}

export function formatCsvTime(iso) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const h = String(date.getHours()).padStart(2, '0')
  const mi = String(date.getMinutes()).padStart(2, '0')
  const s = String(date.getSeconds()).padStart(2, '0')
  return `${y}-${m}-${day} ${h}:${mi}:${s}`
}

export function dateStamp(date = new Date()) {
  return (
    date.getFullYear() +
    String(date.getMonth() + 1).padStart(2, '0') +
    String(date.getDate()).padStart(2, '0') +
    '-' +
    String(date.getHours()).padStart(2, '0') +
    String(date.getMinutes()).padStart(2, '0')
  )
}

export function csvEscape(value) {
  const text = String(value == null ? '' : value)
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function downloadFile(content, filename, mime) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  window.setTimeout(() => {
    if (link.parentNode) link.parentNode.removeChild(link)
    URL.revokeObjectURL(url)
  }, 500)
}

export async function readTextSmart(file) {
  const buffer = await file.arrayBuffer()
  const bytes = new Uint8Array(buffer)
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    return new TextDecoder('utf-16le').decode(buffer)
  }
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    return new TextDecoder('utf-16be').decode(buffer)
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer)
  } catch {
    try {
      return new TextDecoder('gb18030').decode(buffer)
    } catch {
      return new TextDecoder('utf-8').decode(buffer)
    }
  }
}

export function nameSizeClass(name) {
  const length = Array.from(String(name || '')).length
  if (length > 6) return 'is-xlong'
  if (length > 4) return 'is-long'
  return ''
}
