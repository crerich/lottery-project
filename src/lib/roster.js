import { LIMITS } from './data'
import { cleanText } from './utils'

export function rosterToText(participants) {
  return participants
    .map((person) => {
      if (person.no) return `${person.no},${person.name},${person.dept || ''}`
      if (person.dept) return `${person.name},${person.dept}`
      return person.name
    })
    .join('\n')
}

export function parseRosterText(text) {
  const items = []
  const seen = new Set()
  let duplicates = 0
  let skipped = 0
  let sawData = false
  const lines = String(text == null ? '' : text)
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim()
    if (!line || line.charAt(0) === '#') continue
    const parts = line.split(/\t|,|，|;|；/).map((part) => part.trim())

    if (!sawData) {
      const probe = parts.join(' ').toLowerCase()
      const hasName = /姓名|名字|name/.test(probe)
      const hasMeta = /部门|工号|编号|dept|department|id/.test(probe)
      if ((parts.length === 1 && /^(姓名|名字|name)$/i.test(parts[0])) || (hasName && hasMeta)) {
        skipped += 1
        sawData = true
        continue
      }
      sawData = true
    }

    let no = ''
    let name = ''
    let dept = ''
    if (parts.length >= 3) {
      no = parts[0]
      name = parts[1]
      dept = parts.slice(2).join(' ').trim()
    } else if (parts.length === 2) {
      name = parts[0]
      dept = parts[1]
    } else {
      name = parts[0]
    }

    no = cleanText(no, '', LIMITS.noLength)
    name = cleanText(name, '', LIMITS.nameLength)
    dept = cleanText(dept, '', LIMITS.deptLength)
    if (!name) {
      skipped += 1
      continue
    }
    const key = [no, name, dept].join('\u241F')
    if (seen.has(key)) {
      duplicates += 1
      continue
    }
    seen.add(key)
    if (items.length >= LIMITS.participants) {
      skipped += 1
      continue
    }
    items.push({ no, name, dept })
  }
  return { items, duplicates, skipped }
}

export function rosterPreviewText(parsed) {
  if (!parsed || !parsed.items.length) {
    return parsed && parsed.skipped ? `未识别到姓名 · 跳过 ${parsed.skipped} 行` : '尚未识别到有效名单'
  }
  let text = `已识别 ${parsed.items.length} 位来宾`
  if (parsed.duplicates) text += ` · 合并 ${parsed.duplicates} 条重复`
  if (parsed.skipped) text += ` · 跳过 ${parsed.skipped} 行`
  return text
}
