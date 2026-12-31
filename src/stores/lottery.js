import { computed, reactive, ref, watch } from 'vue'
import {
  LIMITS,
  PRIZE_COLORS,
  PRIZE_COLOR_KEYS,
  buildDefaultState,
  colorOf,
} from '@/lib/data'
import { NovaSoundEngine } from '@/lib/audio'
import {
  clampInt,
  cleanText,
  csvEscape,
  dateStamp,
  downloadFile,
  formatCsvTime,
  normalizeDate,
  randomInt,
  readTextSmart,
  sampleUnique,
  uid,
} from '@/lib/utils'
import { parseRosterText, rosterToText } from '@/lib/roster'
import {
  REDUCED,
  fireFinaleConfetti,
  fireRoundConfetti,
} from '@/composables/useCanvasFx'

export const STORAGE_KEY = 'nova-gala-draw-v1'
export const TABS = ['prizes', 'roster', 'history', 'settings']

export const boot = reactive({
  restoredBadState: false,
  storageUnavailable: false,
  storageWarned: false,
})

export const sound = new NovaSoundEngine()

function loadInitialState() {
  let raw = null
  try {
    raw = window.localStorage.getItem(STORAGE_KEY)
  } catch {
    boot.storageUnavailable = true
  }
  if (raw) {
    try {
      return normalizeState(JSON.parse(raw))
    } catch {
      boot.restoredBadState = true
    }
  }
  return normalizeState(buildDefaultState())
}

/* --------------------------------------------------------------------------
   Reactive state
   -------------------------------------------------------------------------- */

export const state = reactive(loadInitialState())

/** 抽奖滚动时的临时状态，不写入 localStorage。 */
export const rolling = ref(null)
export const rollingSlots = ref([])
export const drawerOpen = ref(false)
export const drawerTab = ref('prizes')
export const modal = ref(null)
export const toasts = ref([])
export const rosterQuery = ref('')
export const fullscreenActive = ref(false)
export const announcement = ref('')

let tickTimer = null
let toastSeq = 0
let announcementTimer = null
let persistTimer = null

/* --------------------------------------------------------------------------
   Toasts / persistent state
   -------------------------------------------------------------------------- */

export function showToast(message, duration = 2500) {
  while (toasts.value.length >= 3) toasts.value.shift()
  const toast = { id: (toastSeq += 1), message, leaving: false }
  toasts.value.push(toast)

  window.setTimeout(() => {
    const target = toasts.value.find((item) => item.id === toast.id)
    if (!target) return
    target.leaving = true
    window.setTimeout(() => {
      const index = toasts.value.findIndex((item) => item.id === toast.id)
      if (index >= 0) toasts.value.splice(index, 1)
    }, 240)
  }, duration)
}

export function announce(message) {
  window.clearTimeout(announcementTimer)
  announcement.value = ''
  announcementTimer = window.setTimeout(() => {
    announcement.value = message
  }, 40)
}

function queuePersist() {
  if (boot.storageUnavailable) return
  window.clearTimeout(persistTimer)
  persistTimer = window.setTimeout(persistNow, 100)
}

export function persistNow() {
  if (boot.storageUnavailable) return
  try {
    const snapshot = {
      ...state,
      ui: {
        ...state.ui,
        mode: state.ui.mode === 'rolling' ? 'idle' : state.ui.mode,
      },
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot))
  } catch {
    boot.storageUnavailable = true
    if (!boot.storageWarned) {
      boot.storageWarned = true
      showToast('浏览器本地存储不可用，刷新页面后数据可能丢失', 3600)
    }
  }
}

watch(state, queuePersist, { deep: true })
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', persistNow)
}

/* --------------------------------------------------------------------------
   Sound helpers
   -------------------------------------------------------------------------- */

export function soundCall(method, ...args) {
  try {
    if (sound && typeof sound[method] === 'function') return sound[method](...args)
  } catch (error) {
    console.warn('[NOVA] Sound error:', error)
  }
  return undefined
}

function syncSoundFromState(initialize) {
  sound.enabled = !!state.settings.sound
  sound.volume = Math.max(0, Math.min(1, Number(state.settings.volume) / 100))
  sound.ambientOn = !!state.settings.ambient
  if (initialize) {
    soundCall('applyVolume')
    return
  }
  soundCall('stopAmbient')
  soundCall('applyVolume')
  if (sound.enabled) {
    const attempt = soundCall('unlock')
    if (attempt && typeof attempt.then === 'function') {
      attempt
        .then(() => {
          if (sound.ambientOn) soundCall('startAmbient')
        })
        .catch(() => {})
    }
  }
}

/* --------------------------------------------------------------------------
   Derived state
   -------------------------------------------------------------------------- */

export function prizeDrawn(prizeId) {
  let count = 0
  for (let i = 0; i < state.history.length; i += 1) {
    if (state.history[i].prizeId === prizeId) count += state.history[i].winners.length
  }
  return count
}

export const totalDrawn = computed(() =>
  state.history.reduce((sum, round) => sum + round.winners.length, 0),
)

export const totalSlots = computed(() =>
  state.prizes.reduce((sum, prize) => sum + prize.total, 0),
)

export const plannedRounds = computed(() =>
  state.prizes.reduce((sum, prize) => sum + Math.max(1, Math.ceil(prize.total / prize.batch)), 0),
)

export const allDone = computed(
  () =>
    state.prizes.length > 0 &&
    state.prizes.every((prize) => prizeDrawn(prize.id) >= prize.total),
)

export const winnerIds = computed(() => {
  const ids = new Set()
  state.history.forEach((round) => {
    round.winners.forEach((winner) => {
      if (winner.id) ids.add(winner.id)
    })
  })
  return ids
})

export const eligible = computed(() => {
  if (state.settings.allowRepeat) return state.participants.slice()
  const won = winnerIds.value
  return state.participants.filter((person) => !won.has(person.id))
})

export const activePrize = computed(
  () => state.prizes.find((prize) => prize.id === state.activePrizeId) || null,
)

export function nextAvailablePrize(afterId) {
  if (!state.prizes.length) return null
  let start = state.prizes.findIndex((prize) => prize.id === afterId)
  if (start < 0) start = state.prizes.length - 1
  for (let step = 1; step <= state.prizes.length; step += 1) {
    const prize = state.prizes[(start + step) % state.prizes.length]
    if (prizeDrawn(prize.id) < prize.total) return prize
  }
  return null
}

export const lastReveal = computed(() => {
  if (!state.ui.lastRoundId) return null
  return state.history.find((round) => round.id === state.ui.lastRoundId) || null
})

export const roundInfo = computed(() => {
  const planned = Math.max(plannedRounds.value, state.history.length, 1)
  const mode = state.ui.mode
  if (mode === 'finale') return { no: planned, total: planned }
  if (mode === 'rolling') {
    const no = state.history.length + 1
    return { no, total: Math.max(planned, no) }
  }
  if (mode === 'revealed') {
    const last = lastReveal.value
    if (last) {
      const no = last.roundNo || state.history.length
      return { no, total: Math.max(planned, no) }
    }
  }
  const no = Math.min(state.history.length + 1, planned)
  return { no, total: planned }
})

export function upcomingCount(prize) {
  if (!prize) return 0
  const remaining = Math.max(0, prize.total - prizeDrawn(prize.id))
  return Math.max(0, Math.min(prize.batch, remaining, eligible.value.length))
}

export function getIntensity(prize) {
  if (!prize) return 0
  if (prize.total <= 1) return 2
  if (prize.total <= 2) return 1
  const index = state.prizes.findIndex((item) => item.id === prize.id)
  return index >= state.prizes.length - 2 ? 1 : 0
}

export const accentKey = computed(() => {
  if (state.ui.mode === 'finale') return 'gold'
  const prize = activePrize.value
  return prize && PRIZE_COLORS[prize.color] ? prize.color : 'mint'
})

export const accentColor = computed(() => colorOf(accentKey.value))

function buildPrimaryInfo() {
  if (state.ui.mode === 'rolling') {
    return { action: 'reveal', label: '立即揭晓', hint: '再按空格，锁定本轮幸运星', icon: 'spark' }
  }
  if (state.ui.mode === 'finale') {
    return { action: 'view-winners', label: '查看获奖名单', hint: '全部奖项已完美收官', icon: 'list' }
  }
  if (!state.prizes.length) {
    return { action: 'add-prize', label: '新增奖项', hint: '先设置一个奖项再开始', icon: 'plus' }
  }
  if (allDone.value) {
    return {
      action: 'finale',
      label: '圆满收官',
      hint: '最后一轮已揭晓，按空格点亮终章',
      icon: 'spark',
    }
  }

  const prize = activePrize.value
  if (!prize) {
    const next = nextAvailablePrize(null)
    return next
      ? { action: 'next-prize', label: `下一奖项 · ${next.name}`, hint: '按空格键切换奖项', icon: 'arrowRight', nextId: next.id }
      : { action: 'add-prize', label: '新增奖项', hint: '先设置一个奖项再开始', icon: 'plus' }
  }

  const remaining = prize.total - prizeDrawn(prize.id)
  if (remaining <= 0) {
    const next = nextAvailablePrize(prize.id)
    if (next) {
      return { action: 'next-prize', label: `下一奖项 · ${next.name}`, hint: '按空格键切换奖项', icon: 'arrowRight', nextId: next.id }
    }
    return { action: 'finale', label: '圆满收官', hint: '全部奖项已抽完，按空格点亮终章', icon: 'spark' }
  }

  const pool = eligible.value
  if (!pool.length) {
    if (!state.participants.length) {
      return { action: 'open-roster', label: '添加候选人', hint: '候选池为空，先录入名单', icon: 'users' }
    }
    return { action: 'open-settings', label: '候选池已空', hint: '开启「允许重复中奖」或补充名单', icon: 'settings' }
  }

  const count = Math.min(prize.batch, remaining, pool.length)
  return {
    action: 'start',
    label: state.ui.mode === 'revealed' ? '继续抽奖' : '开始抽奖',
    hint: `本轮 ${count} 位 · ${pool.length} 位候选`,
    icon: 'play',
  }
}

export const primaryInfo = computed(buildPrimaryInfo)

/* --------------------------------------------------------------------------
   State normalization (supports legacy and imported backups)
   -------------------------------------------------------------------------- */

export function normalizeState(raw) {
  if (!raw || typeof raw !== 'object') throw new Error('Invalid state')
  const event = {
    title: cleanText(raw.event && raw.event.title, '星核之夜', LIMITS.eventTitleLength) || '星核之夜',
    edition:
      cleanText(raw.event && raw.event.edition, '2026 ANNUAL GALA', LIMITS.eventEditionLength) || '2026 ANNUAL GALA',
  }

  const participants = []
  const participantIds = new Set()
  if (Array.isArray(raw.participants)) {
    for (let i = 0; i < raw.participants.length && participants.length < LIMITS.participants; i += 1) {
      const p = raw.participants[i]
      if (!p) continue
      const name = cleanText(p.name, '', LIMITS.nameLength)
      if (!name) continue
      let id = typeof p.id === 'string' && p.id ? p.id : uid('p')
      while (participantIds.has(id)) id = uid('p')
      participantIds.add(id)
      participants.push({
        id,
        no: cleanText(p.no, '', LIMITS.noLength),
        name,
        dept: cleanText(p.dept, '', LIMITS.deptLength),
      })
    }
  }

  const prizes = []
  const prizeIds = new Set()
  if (Array.isArray(raw.prizes)) {
    for (let i = 0; i < raw.prizes.length && prizes.length < LIMITS.prizes; i += 1) {
      const p = raw.prizes[i]
      if (!p) continue
      const name = cleanText(p.name, '', LIMITS.prizeNameLength)
      if (!name) continue
      let id = typeof p.id === 'string' && p.id ? p.id : uid('prize')
      while (prizeIds.has(id)) id = uid('prize')
      prizeIds.add(id)
      const total = clampInt(p.total, 1, 1, LIMITS.maxPrizeTotal)
      const batch = clampInt(p.batch, Math.min(total, 5), 1, Math.min(LIMITS.maxBatch, total))
      const color = PRIZE_COLOR_KEYS.includes(p.color)
        ? p.color
        : PRIZE_COLOR_KEYS[prizes.length % PRIZE_COLOR_KEYS.length]
      prizes.push({ id, name, total, batch, color })
    }
  }

  const history = []
  if (Array.isArray(raw.history)) {
    for (let i = 0; i < raw.history.length && history.length < 500; i += 1) {
      const r = raw.history[i]
      if (!r || !Array.isArray(r.winners)) continue
      const winners = []
      const seen = new Set()
      for (let j = 0; j < r.winners.length && winners.length < 500; j += 1) {
        const w = r.winners[j]
        if (!w) continue
        const name = cleanText(w.name, '', LIMITS.nameLength)
        if (!name) continue
        const key = [w.id || '', name, w.dept || '', w.no || ''].join('\u241F')
        if (seen.has(key)) continue
        seen.add(key)
        winners.push({
          id: typeof w.id === 'string' ? w.id : '',
          name,
          dept: cleanText(w.dept, '', LIMITS.deptLength),
          no: cleanText(w.no, '', LIMITS.noLength),
        })
      }
      if (!winners.length) continue
      let roundId = typeof r.id === 'string' && r.id ? r.id : uid('round')
      while (history.some((item) => item.id === roundId)) roundId = uid('round')
      const prizeId = typeof r.prizeId === 'string' ? r.prizeId : ''
      const knownPrize = prizes.find((prize) => prize.id === prizeId) || null
      const prizeName = cleanText(r.prizeName, knownPrize ? knownPrize.name : '奖项', LIMITS.prizeNameLength) || '奖项'
      const prizeColor = PRIZE_COLOR_KEYS.includes(r.prizeColor)
        ? r.prizeColor
        : knownPrize
          ? knownPrize.color
          : 'mint'
      history.push({
        id: roundId,
        prizeId,
        prizeName,
        prizeColor,
        roundNo: clampInt(r.roundNo, history.length + 1, 1, 99999),
        winners,
        at: normalizeDate(r.at),
      })
    }
  }

  const drawnMap = new Map()
  history.forEach((round) => {
    drawnMap.set(round.prizeId, (drawnMap.get(round.prizeId) || 0) + round.winners.length)
  })
  prizes.forEach((prize) => {
    const drawn = drawnMap.get(prize.id) || 0
    if (drawn > prize.total) prize.total = drawn
    if (prize.batch > prize.total) prize.batch = Math.max(1, prize.total)
    if (prize.batch > LIMITS.maxBatch) prize.batch = LIMITS.maxBatch
  })
  const prizeMap = new Map(prizes.map((prize) => [prize.id, prize]))
  history.forEach((round) => {
    const prize = prizeMap.get(round.prizeId)
    if (prize) {
      round.prizeName = prize.name
      round.prizeColor = prize.color
    }
  })
  history.forEach((round, index) => {
    round.roundNo = index + 1
  })

  const settings = {
    sound: !(raw.settings && raw.settings.sound === false),
    ambient: !!(raw.settings && raw.settings.ambient === true),
    volume: clampInt(raw.settings && raw.settings.volume, 70, 0, 100),
    allowRepeat: !!(raw.settings && raw.settings.allowRepeat === true),
    hostMode: !(raw.settings && raw.settings.hostMode === false),
  }

  let activePrizeId = prizes.some((prize) => prize.id === raw.activePrizeId)
    ? raw.activePrizeId
    : null
  let mode = raw.ui && ['idle', 'revealed', 'finale'].includes(raw.ui.mode) ? raw.ui.mode : 'idle'
  let lastRoundId = raw.ui && typeof raw.ui.lastRoundId === 'string' ? raw.ui.lastRoundId : null
  const all =
    prizes.length > 0 &&
    prizes.every((prize) => (drawnMap.get(prize.id) || 0) >= prize.total)

  if (mode === 'revealed') {
    const last = history.find((round) => round.id === lastRoundId) || null
    if (!last || !prizeMap.has(last.prizeId)) {
      mode = 'idle'
      lastRoundId = null
    } else {
      activePrizeId = last.prizeId
    }
  }
  if (mode === 'finale' && !all) mode = 'idle'
  if (mode === 'idle' && all) mode = 'finale'
  if (!prizes.length) {
    mode = 'idle'
    lastRoundId = null
    activePrizeId = null
  }
  if (mode !== 'revealed') lastRoundId = null

  if (!activePrizeId) {
    const pending = prizes.find((prize) => (drawnMap.get(prize.id) || 0) < prize.total) || prizes[0]
    activePrizeId = pending ? pending.id : null
  }
  if (mode === 'idle' && activePrizeId) {
    const current = prizeMap.get(activePrizeId)
    if (current && (drawnMap.get(current.id) || 0) >= current.total) {
      const start = prizes.findIndex((prize) => prize.id === current.id)
      for (let step = 1; step <= prizes.length; step += 1) {
        const candidate = prizes[(start + step) % prizes.length]
        if ((drawnMap.get(candidate.id) || 0) < candidate.total) {
          activePrizeId = candidate.id
          break
        }
      }
    }
  }

  return {
    version: 1,
    event,
    participants,
    prizes,
    history,
    activePrizeId,
    settings,
    ui: { mode, lastRoundId },
  }
}

export function reconcileState(options = {}) {
  if (!state.prizes.length) {
    state.activePrizeId = null
    state.ui.mode = 'idle'
    state.ui.lastRoundId = null
    return
  }
  if (!state.prizes.some((prize) => prize.id === state.activePrizeId)) {
    const pending = state.prizes.find((prize) => prizeDrawn(prize.id) < prize.total)
    state.activePrizeId = (pending || state.prizes[0]).id
  }
  if (state.ui.mode === 'rolling') return

  const all = allDone.value
  const last = state.history.find((round) => round.id === state.ui.lastRoundId) || null
  const lastRoundValid = !!(
    last && state.prizes.some((prize) => prize.id === last.prizeId)
  )

  if (state.ui.mode === 'revealed') {
    if (lastRoundValid) state.activePrizeId = last.prizeId
    else {
      state.ui.mode = 'idle'
      state.ui.lastRoundId = null
    }
  }
  if (state.ui.mode === 'finale' && !all) state.ui.mode = 'idle'
  if (state.ui.mode === 'idle') {
    state.ui.lastRoundId = null
    if (all) {
      state.ui.mode = 'finale'
    } else if (!options.keepActive) {
      const active = activePrize.value
      if (active && prizeDrawn(active.id) >= active.total) {
        const next = nextAvailablePrize(active.id)
        if (next) state.activePrizeId = next.id
      }
    }
  }
  if (state.ui.mode === 'finale') state.ui.lastRoundId = null
}

/* --------------------------------------------------------------------------
   Drawer / modal / panel orchestration
   -------------------------------------------------------------------------- */

export function openDrawer(tab) {
  if (state.ui.mode === 'rolling') {
    showToast('抽奖进行中，请先揭晓本轮')
    return
  }
  if (tab && TABS.includes(tab)) {
    drawerTab.value = tab
    if (drawerOpen.value) return
  }
  if (drawerOpen.value) return
  if (!TABS.includes(drawerTab.value)) drawerTab.value = 'prizes'
  drawerOpen.value = true
}

export function closeDrawer() {
  if (!drawerOpen.value) return
  drawerOpen.value = false
}

export function switchDrawerTab(tab) {
  if (state.ui.mode === 'rolling') {
    showToast('抽奖进行中，请先揭晓本轮')
    return
  }
  if (TABS.includes(tab)) drawerTab.value = tab
}

export function openConfirm(options) {
  modal.value = {
    type: 'confirm',
    eyebrow: options.eyebrow || 'PLEASE CONFIRM',
    title: options.title || '请确认',
    message: options.message || '',
    confirmLabel: options.confirmLabel || '确认',
    cancelLabel: options.cancelLabel || '取消',
    danger: options.danger !== false,
    onConfirm: options.onConfirm,
  }
}

export function openRosterModal() {
  if (state.ui.mode === 'rolling') {
    showToast('抽奖进行中，请先揭晓本轮')
    return
  }
  modal.value = { type: 'roster', text: rosterToText(state.participants) }
}

export function closeModal() {
  modal.value = null
}

export function confirmModalAction() {
  const current = modal.value
  if (!current || current.type !== 'confirm') return
  modal.value = null
  try {
    if (typeof current.onConfirm === 'function') current.onConfirm()
  } catch (error) {
    console.error('[NOVA] Confirm action failed:', error)
    showToast('操作未完成，请重试')
  }
}

/* --------------------------------------------------------------------------
   Round flow
   -------------------------------------------------------------------------- */

function clearTickTimer() {
  if (tickTimer) {
    window.clearInterval(tickTimer)
    tickTimer = null
  }
}

function makeRollingSlot() {
  const pool = eligible.value
  if (!pool.length) return { id: '', name: '等待中', dept: '' }
  const person = pool[randomInt(pool.length)]
  return { id: person.id, name: person.name, dept: person.dept || '' }
}

function fillRollingSlots(count) {
  rollingSlots.value = Array.from({ length: count }, makeRollingSlot)
}

function rotateRollingSlots() {
  if (!rolling.value || state.ui.mode !== 'rolling') return
  const pool = eligible.value
  if (!pool.length) return
  rollingSlots.value = rollingSlots.value.map((previous) => {
    let pick = pool[Math.floor(Math.random() * pool.length)]
    let guard = 0
    while (pool.length > 1 && previous && previous.name === pick.name && guard < 5) {
      pick = pool[Math.floor(Math.random() * pool.length)]
      guard += 1
    }
    return { id: pick.id, name: pick.name, dept: pick.dept || '' }
  })
}

export function startRound() {
  if (state.ui.mode === 'rolling' || state.ui.mode === 'finale') return
  const prize = activePrize.value
  if (!prize) return
  const remaining = Math.max(0, prize.total - prizeDrawn(prize.id))
  const count = Math.min(prize.batch, remaining, eligible.value.length)
  if (count <= 0) {
    showToast(primaryInfo.value.hint || '当前无法开始抽奖')
    soundCall('error')
    return
  }

  rolling.value = { prizeId: prize.id, count, startedAt: performance.now() }
  fillRollingSlots(count)
  state.ui.mode = 'rolling'
  state.ui.lastRoundId = null

  soundCall('unlock')
  soundCall('start')
  clearTickTimer()
  if (!REDUCED) {
    tickTimer = window.setInterval(() => {
      if (state.ui.mode !== 'rolling') {
        clearTickTimer()
        return
      }
      rotateRollingSlots()
      soundCall('tick')
    }, 85)
  }
  announce('抽奖开始，请稍候。')
}

export function revealRound() {
  if (state.ui.mode !== 'rolling' || !rolling.value) return
  if (performance.now() - rolling.value.startedAt < 520) {
    showToast('让名字再飞一会儿…', 1100)
    return
  }
  const pool = eligible.value
  if (!pool.length) {
    clearTickTimer()
    rolling.value = null
    rollingSlots.value = []
    state.ui.mode = 'idle'
    showToast('候选池已空，暂时无法揭晓')
    return
  }

  const prize =
    state.prizes.find((item) => item.id === rolling.value.prizeId) || activePrize.value
  if (!prize) return
  const remaining = Math.max(0, prize.total - prizeDrawn(prize.id))
  const count = Math.min(rolling.value.count, remaining, pool.length)
  const winners = sampleUnique(pool, count)
  if (!winners.length) return

  const entry = {
    id: uid('round'),
    prizeId: prize.id,
    prizeName: prize.name,
    prizeColor: prize.color,
    roundNo: state.history.length + 1,
    winners: winners.map((person) => ({
      id: person.id,
      name: person.name,
      dept: person.dept || '',
      no: person.no || '',
    })),
    at: new Date().toISOString(),
  }

  const intensity = getIntensity(prize)
  const confettiColor = colorOf(prize.color)
  clearTickTimer()
  rolling.value = null
  rollingSlots.value = []
  state.history.push(entry)
  state.activePrizeId = prize.id
  state.ui.mode = 'revealed'
  state.ui.lastRoundId = entry.id

  soundCall('reveal', count, intensity)
  if (!REDUCED) {
    window.setTimeout(() => fireRoundConfetti(count, intensity, confettiColor), 110)
  }
  announce(
    `${prize.name}本轮中奖者：${entry.winners.map((winner) => winner.name).join('、')}。`,
  )
}

export function enterFinale() {
  if (!allDone.value) return
  state.ui.mode = 'finale'
  state.ui.lastRoundId = null
  clearTickTimer()
  rolling.value = null
  rollingSlots.value = []
  soundCall('finale')
  if (!REDUCED) window.setTimeout(fireFinaleConfetti, 140)
  announce('全部奖项已抽完，活动圆满收官。')
}

export function handlePrimary() {
  if (drawerOpen.value || modal.value) return
  const info = primaryInfo.value
  switch (info.action) {
    case 'start':
      startRound()
      break
    case 'reveal':
      revealRound()
      break
    case 'finale':
      enterFinale()
      break
    case 'next-prize':
      if (info.nextId) selectPrize(info.nextId)
      break
    case 'view-winners':
      openDrawer('history')
      break
    case 'open-roster':
      openDrawer('roster')
      break
    case 'open-settings':
      openDrawer('settings')
      break
    case 'add-prize':
      openDrawer('prizes')
      addPrize()
      break
    default:
      break
  }
}

/* --------------------------------------------------------------------------
   Prize management
   -------------------------------------------------------------------------- */

export function selectPrize(id, options = {}) {
  if (!id) return
  if (state.ui.mode === 'rolling') {
    showToast('抽奖进行中，请先揭晓本轮')
    return
  }
  const prize = state.prizes.find((item) => item.id === id)
  if (!prize) return
  if (allDone.value) {
    if (drawerOpen.value) drawerTab.value = 'history'
    return
  }
  if (id === state.activePrizeId) {
    if (options.closeDrawer) closeDrawer()
    return
  }
  if (prizeDrawn(prize.id) >= prize.total) {
    showToast(`「${prize.name}」已抽完，请选择其他奖项`)
    return
  }

  state.activePrizeId = prize.id
  state.ui.mode = 'idle'
  state.ui.lastRoundId = null
  if (options.closeDrawer) closeDrawer()
  if (options.fromDrawer || options.closeDrawer) {
    showToast(`已切换至「${prize.name}」`, 1800)
  }
}

export function selectPrizeColor(colorKey) {
  if (!PRIZE_COLORS[colorKey]) return
  if (state.ui.mode === 'rolling') {
    showToast('抽奖进行中，请先揭晓本轮')
    return
  }
  const prize = activePrize.value
  if (!prize || prize.color === colorKey) return
  prize.color = colorKey
  state.history.forEach((round) => {
    if (round.prizeId === prize.id) round.prizeColor = colorKey
  })
}

export function addPrize() {
  if (state.prizes.length >= LIMITS.prizes) {
    showToast(`最多可设置 ${LIMITS.prizes} 个奖项`)
    return
  }
  const existingNames = new Set(state.prizes.map((prize) => prize.name))
  let name = '新奖项'
  let suffix = 2
  while (existingNames.has(name)) {
    name = `新奖项 ${suffix}`
    suffix += 1
  }
  const usedColors = new Set(state.prizes.map((prize) => prize.color))
  const color =
    PRIZE_COLOR_KEYS.find((key) => !usedColors.has(key)) ||
    PRIZE_COLOR_KEYS[state.prizes.length % PRIZE_COLOR_KEYS.length]
  state.prizes.push({ id: uid('prize'), name, total: 1, batch: 1, color })
  reconcileState()
  showToast(`已新增「${name}」，可在下方编辑`, 1800)
}

export function movePrize(id, direction) {
  if (state.ui.mode === 'rolling') return
  const index = state.prizes.findIndex((prize) => prize.id === id)
  if (index < 0) return
  const target = index + (direction === 'up' ? -1 : 1)
  if (target < 0 || target >= state.prizes.length) return
  const temp = state.prizes[index]
  state.prizes[index] = state.prizes[target]
  state.prizes[target] = temp
}

export function deletePrize(id) {
  const index = state.prizes.findIndex((prize) => prize.id === id)
  if (index < 0) return
  const removed = state.prizes[index]
  state.prizes.splice(index, 1)
  state.history = state.history.filter((round) => round.prizeId !== id)
  state.history.forEach((round, roundIndex) => {
    round.roundNo = roundIndex + 1
  })
  if (state.activePrizeId === id) state.activePrizeId = null
  reconcileState()
  showToast(`已删除奖项「${removed.name}」`, 1900)
}

export function requestDeletePrize(id) {
  if (state.ui.mode === 'rolling') {
    showToast('抽奖进行中，请先揭晓本轮')
    return
  }
  const prize = state.prizes.find((item) => item.id === id)
  if (!prize) return
  const drawn = prizeDrawn(id)
  openConfirm({
    eyebrow: 'DELETE PRIZE',
    title: `删除「${prize.name}」？`,
    message:
      drawn > 0
        ? `这个奖项已有 ${drawn} 人次中奖。删除后，对应的中奖记录也会从名单中移除，且无法恢复。`
        : '删除后，该奖项会从出场顺序中移除。',
    confirmLabel: '删除奖项',
    danger: true,
    onConfirm: () => deletePrize(id),
  })
}

/**
 * 更新当前奖项的编辑字段。返回规范化后的值，供输入框回写。
 */
export function updateActivePrizeField(field, rawValue) {
  const prize = activePrize.value
  if (!prize) return ''

  let normalized
  if (field === 'name') {
    const name = cleanText(rawValue, '', LIMITS.prizeNameLength)
    if (!name) return prize.name
    prize.name = name
    state.history.forEach((round) => {
      if (round.prizeId === prize.id) round.prizeName = name
    })
    normalized = name
  } else if (field === 'total') {
    const drawn = prizeDrawn(prize.id)
    const value = clampInt(rawValue, prize.total, Math.max(1, drawn), LIMITS.maxPrizeTotal)
    prize.total = value
    if (prize.batch > value) prize.batch = Math.min(LIMITS.maxBatch, value)
    normalized = String(value)
  } else if (field === 'batch') {
    const value = clampInt(rawValue, prize.batch, 1, Math.min(LIMITS.maxBatch, prize.total))
    prize.batch = value
    normalized = String(value)
  } else {
    return ''
  }

  reconcileState({ keepActive: true })
  return normalized
}

/* --------------------------------------------------------------------------
   Undo / clear / reset
   -------------------------------------------------------------------------- */

export function undoLastRound() {
  if (!state.history.length) return
  const removed = state.history.pop()
  clearTickTimer()
  rolling.value = null
  rollingSlots.value = []
  if (
    removed.prizeId &&
    state.prizes.some((prize) => prize.id === removed.prizeId)
  ) {
    state.activePrizeId = removed.prizeId
  }
  state.ui.mode = 'idle'
  state.ui.lastRoundId = null
  reconcileState()
  soundCall('undo')
  showToast(
    `已撤销「${removed.prizeName}」上一轮，${removed.winners.length} 位来宾已回到候选池`,
    2500,
  )
}

export function requestUndo() {
  if (state.ui.mode === 'rolling') {
    showToast('抽奖进行中，请先揭晓本轮')
    return
  }
  if (!state.history.length) {
    showToast('还没有可以撤销的轮次')
    return
  }
  const last = state.history[state.history.length - 1]
  openConfirm({
    eyebrow: 'UNDO LAST ROUND',
    title: '撤销上一轮？',
    message: `「${last.prizeName}」上一轮的 ${last.winners.length} 位中奖者将回到候选池，该轮记录也会从名单中移除。`,
    confirmLabel: '撤销本轮',
    danger: true,
    onConfirm: undoLastRound,
  })
}

export function clearHistoryConfirmed() {
  if (!state.history.length) return
  clearTickTimer()
  rolling.value = null
  rollingSlots.value = []
  state.history = []
  state.ui = { mode: 'idle', lastRoundId: null }
  const pending =
    state.prizes.find((prize) => prizeDrawn(prize.id) < prize.total) || state.prizes[0]
  state.activePrizeId = pending ? pending.id : null
  reconcileState()
  showToast('中奖记录已清空，抽奖回到起点', 2200)
}

export function requestClearHistory() {
  if (!state.history.length) {
    showToast('还没有中奖记录')
    return
  }
  openConfirm({
    eyebrow: 'CLEAR HISTORY',
    title: '清空全部中奖记录？',
    message: `将清空 ${state.history.length} 轮中奖记录（共 ${totalDrawn.value} 人次），名单和奖项设置会保留，抽奖进度回到起点。`,
    confirmLabel: '清空中奖记录',
    danger: true,
    onConfirm: clearHistoryConfirmed,
  })
}

/* --------------------------------------------------------------------------
   Roster management
   -------------------------------------------------------------------------- */

export function applyRosterFromModal(confirmChecked) {
  const current = modal.value
  if (!current || current.type !== 'roster') return
  const parsed = parseRosterText(current.text)
  if (!parsed.items.length) {
    showToast('请至少输入一位来宾，例如：沈星遥,产品中心')
    soundCall('error')
    return
  }
  if (state.history.length && !confirmChecked) {
    showToast('请先勾选确认清空现有中奖记录')
    return
  }
  modal.value = null
  applyRoster(parsed.items)
}

export function applyRoster(items) {
  clearTickTimer()
  rolling.value = null
  rollingSlots.value = []
  state.participants = items.map((person) => ({
    id: uid('p'),
    no: person.no || '',
    name: person.name,
    dept: person.dept || '',
  }))
  state.history = []
  state.ui = { mode: 'idle', lastRoundId: null }
  rosterQuery.value = ''
  const pending =
    state.prizes.find((prize) => prizeDrawn(prize.id) < prize.total) || state.prizes[0]
  state.activePrizeId = pending ? pending.id : null
  reconcileState()
  if (drawerOpen.value) drawerTab.value = 'roster'
  showToast(`新名单已生效：共 ${state.participants.length} 位来宾`, 2400)
}

/**
 * 控制台名单页的“快速添加”。返回是否成功，组件据此清空并重新聚焦输入框。
 */
export function addParticipantQuick(rawName, rawDept) {
  if (state.ui.mode === 'rolling') return false
  const name = cleanText(rawName, '', LIMITS.nameLength)
  const dept = cleanText(rawDept, '', LIMITS.deptLength)
  if (!name) {
    showToast('请输入来宾姓名')
    return false
  }
  const duplicate = state.participants.some(
    (person) =>
      person.name.toLowerCase() === name.toLowerCase() &&
      String(person.dept || '').toLowerCase() === dept.toLowerCase(),
  )
  if (duplicate) {
    showToast('名单中已存在同名同部门的来宾')
    return false
  }
  state.participants.push({ id: uid('p'), no: '', name, dept })
  rosterQuery.value = ''
  showToast(`已添加来宾「${name}」`, 1800)
  return true
}

export function removeParticipant(id) {
  const person = state.participants.find((item) => item.id === id)
  if (!person) return
  state.participants = state.participants.filter((item) => item.id !== id)
  reconcileState()
  showToast(`已移除「${person.name}」`, 1800)
}

export function requestRemoveParticipant(id) {
  const person = state.participants.find((item) => item.id === id)
  if (!person) return
  const won = winnerIds.value.has(id)
  openConfirm({
    eyebrow: 'REMOVE GUEST',
    title: `移除「${person.name}」？`,
    message: `这位来宾将从名单中移除。${won ? '已经产生的中奖记录会保留。' : ''}`,
    confirmLabel: '移除来宾',
    danger: true,
    onConfirm: () => removeParticipant(id),
  })
}

export async function loadRosterFile(file) {
  if (!file) return
  try {
    if (file.size > 8 * 1024 * 1024) throw new Error('Roster file too large')
    const text = await readTextSmart(file)
    const current = modal.value
    if (!current || current.type !== 'roster') {
      showToast('请先打开「批量编辑名单」再读取文件')
      return
    }
    modal.value = { ...current, text }
    showToast(`已读取「${file.name}」，请确认名单后应用`, 2400)
  } catch (error) {
    console.warn('[NOVA] Roster file error:', error)
    showToast('名单文件读取失败，请确认文件编码和格式')
  }
}

/* --------------------------------------------------------------------------
   Settings, sound, host mode & fullscreen
   -------------------------------------------------------------------------- */

export function updateEventField(key, rawValue) {
  if (key !== 'title' && key !== 'edition') return ''
  const isTitle = key === 'title'
  const fallback = isTitle ? '星核之夜' : '2026 ANNUAL GALA'
  const value =
    cleanText(rawValue, fallback, isTitle ? LIMITS.eventTitleLength : LIMITS.eventEditionLength) ||
    fallback
  state.event[key] = value
  return value
}

export function setAllowRepeat(enabled) {
  state.settings.allowRepeat = !!enabled
  reconcileState()
  showToast(state.settings.allowRepeat ? '已允许重复中奖' : '已恢复每人仅限中奖一次', 1800)
}

export function setSoundEnabled(enabled) {
  state.settings.sound = !!enabled
  sound.enabled = state.settings.sound
  sound.ambientOn = !!state.settings.ambient
  soundCall('setEnabled', state.settings.sound)
  if (sound.enabled) {
    if (state.settings.ambient) soundCall('setAmbient', true)
    soundCall('click')
  }
}

export function toggleSound() {
  setSoundEnabled(!state.settings.sound)
  showToast(state.settings.sound ? '抽奖音效已开启' : '已静音 · 按 M 可重新开启', 1800)
}

export function setAmbient(enabled) {
  state.settings.ambient = !!enabled
  soundCall('setAmbient', state.settings.ambient)
  showToast(state.settings.ambient ? '氛围配乐已开启' : '氛围配乐已关闭', 1600)
}

export function setVolume(value) {
  const volume = clampInt(value, state.settings.volume, 0, 100)
  state.settings.volume = volume
  soundCall('setVolume', volume / 100)
}

export function toggleHostMode() {
  if (state.ui.mode === 'rolling') {
    showToast('抽奖进行中，请先揭晓本轮再切换视角')
    return
  }
  state.settings.hostMode = !state.settings.hostMode
  showToast(
    state.settings.hostMode ? '已开启主持模式' : '观众视角已就绪 · 按 H 可唤回主持台',
    2000,
  )
}

export function syncFullscreenState() {
  fullscreenActive.value = !!document.fullscreenElement
}

export async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen()
    } else if (document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen()
    } else {
      showToast('当前浏览器不支持全屏，请使用浏览器菜单')
    }
  } catch {
    showToast('全屏请求未成功，请使用浏览器菜单进入全屏')
  }
  syncFullscreenState()
}

/* --------------------------------------------------------------------------
   Export / import / reset
   -------------------------------------------------------------------------- */

export function exportCsv() {
  if (!state.history.length) {
    showToast('还没有中奖记录可导出')
    return
  }
  const rows = [['序号', '奖项', '轮次', '姓名', '部门', '工号', '中奖时间']]
  let sequence = 0
  state.history.forEach((round) => {
    round.winners.forEach((winner) => {
      sequence += 1
      rows.push([
        sequence,
        round.prizeName,
        round.roundNo,
        winner.name,
        winner.dept || '',
        winner.no || '',
        formatCsvTime(round.at),
      ])
    })
  })
  const csv =
    '\uFEFF' + rows.map((row) => row.map(csvEscape).join(',')).join('\r\n')
  const safeTitle =
    (state.event.title || 'NOVA').replace(/[\\/:*?"<>|]/g, '').slice(0, 24) || 'NOVA'
  downloadFile(csv, `${safeTitle}-中奖名单-${dateStamp()}.csv`, 'text/csv;charset=utf-8')
  showToast(`中奖名单已导出，共 ${sequence} 人次`, 2300)
}

export function exportBackup() {
  const payload = {
    app: 'NOVA Draw',
    version: 1,
    exportedAt: new Date().toISOString(),
    state,
  }
  downloadFile(
    JSON.stringify(payload, null, 2),
    `nova-draw-backup-${dateStamp()}.json`,
    'application/json',
  )
  showToast('活动备份已导出', 2000)
}

export function applyImportedState(imported) {
  clearTickTimer()
  rolling.value = null
  rollingSlots.value = []
  Object.assign(state, normalizeState(imported))
  drawerOpen.value = false
  drawerTab.value = 'prizes'
  modal.value = null
  rosterQuery.value = ''
  syncSoundFromState(false)
  showToast('活动备份已导入，已恢复至上次保存的现场', 2600)
}

export async function importBackupFile(file) {
  if (!file) return
  try {
    if (file.size > 5 * 1024 * 1024) throw new Error('File too large')
    const text = await file.text()
    const parsed = JSON.parse(text)
    const raw = parsed && parsed.state ? parsed.state : parsed
    if (
      !raw ||
      typeof raw !== 'object' ||
      !Array.isArray(raw.participants) ||
      !Array.isArray(raw.prizes)
    ) {
      throw new Error('Not a NOVA backup')
    }
    const imported = normalizeState(raw)
    openConfirm({
      eyebrow: 'IMPORT BACKUP',
      title: '导入活动备份？',
      message: `备份中有 ${imported.participants.length} 位来宾、${imported.prizes.length} 个奖项、${imported.history.length} 轮中奖记录。导入会覆盖当前活动，请确认。`,
      confirmLabel: '导入并覆盖',
      danger: true,
      onConfirm: () => applyImportedState(imported),
    })
  } catch (error) {
    console.warn('[NOVA] Import error:', error)
    showToast('这个文件不是有效的 NOVA 活动备份', 2600)
  }
}

export function resetToDemo() {
  clearTickTimer()
  rolling.value = null
  rollingSlots.value = []
  Object.assign(state, normalizeState(buildDefaultState()))
  drawerOpen.value = false
  drawerTab.value = 'prizes'
  modal.value = null
  rosterQuery.value = ''
  syncSoundFromState(false)
  showToast('已恢复为演示数据', 2200)
}

export function requestResetDemo() {
  openConfirm({
    eyebrow: 'RESET DEMO',
    title: '恢复演示数据？',
    message: '将恢复 88 位演示来宾、5 个默认奖项，并清空所有中奖记录、名单修改和活动设置。',
    confirmLabel: '恢复演示数据',
    danger: true,
    onConfirm: resetToDemo,
  })
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */

syncSoundFromState(true)
