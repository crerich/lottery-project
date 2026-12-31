<template>
  <div id="modalOverlay" class="modal-overlay" @click.self="closeModal">
    <div
      id="modal"
      ref="modalEl"
      class="modal"
      :class="{ 'modal--wide': modal.type === 'roster' }"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modalTitle"
      tabindex="-1"
      @keydown.tab="trapFocus"
    >
      <template v-if="modal.type === 'confirm'">
        <div class="modal-top">
          <span class="modal-eyebrow">{{ modal.eyebrow || 'PLEASE CONFIRM' }}</span>
          <button class="icon-btn modal-x" type="button" data-action="close-modal" aria-label="关闭" @click="closeModal" v-html="ICONS.x"></button>
        </div>
        <h2 id="modalTitle">{{ modal.title || '请确认' }}</h2>
        <p class="modal-copy">{{ modal.message || '' }}</p>
        <div class="modal-actions">
          <button class="btn modal-cancel" type="button" data-action="close-modal" @click="closeModal">
            {{ modal.cancelLabel || '取消' }}
          </button>
          <button
            class="btn"
            :class="modal.danger ? 'btn-danger' : 'btn-accent'"
            type="button"
            data-action="modal-confirm"
            @click="confirmModalAction"
          >
            {{ modal.confirmLabel || '确认' }}
          </button>
        </div>
      </template>

      <template v-else-if="modal.type === 'roster'">
        <div class="modal-top">
          <span class="modal-eyebrow">ROSTER / BULK EDIT</span>
          <button class="icon-btn modal-x" type="button" data-action="close-modal" aria-label="关闭" @click="closeModal" v-html="ICONS.x"></button>
        </div>
        <h2 id="modalTitle">批量编辑名单</h2>
        <p class="modal-copy">
          每行一位来宾，支持 <code>姓名,部门</code> 或 <code>工号,姓名,部门</code>，逗号或 Tab 分隔均可；表头会自动跳过，完全相同的条目会自动去重。
        </p>
        <div class="modal-tools">
          <button class="btn btn-ghost btn-small" type="button" data-action="roster-file" @click="pickRosterFile">
            <span v-html="ICONS.upload"></span>从 CSV / TXT 文件读取
          </button>
          <span>也可以直接粘贴表格内容</span>
        </div>
        <textarea
          id="rosterTextarea"
          v-model="modal.text"
          class="modal-textarea"
          spellcheck="false"
          aria-label="批量名单"
        ></textarea>
        <div class="modal-meta">
          <span id="rosterPreview">{{ preview }}</span>
          <span>最多 {{ LIMITS.participants }} 位来宾</span>
        </div>
        <template v-if="hasHistory">
          <div class="modal-warning">
            应用新名单会清空现有的 {{ state.history.length }} 轮中奖记录，待抽名额将全部恢复。
          </div>
          <label class="check-row">
            <input id="rosterConfirmClear" v-model="confirmClear" type="checkbox" />
            <span>我确认清空 {{ state.history.length }} 轮中奖记录并应用新名单</span>
          </label>
        </template>
        <div class="modal-actions">
          <button class="btn modal-cancel" type="button" data-action="close-modal" @click="closeModal">取消</button>
          <button
            id="rosterApplyBtn"
            class="btn btn-accent"
            type="button"
            data-action="apply-roster"
            :disabled="applyDisabled"
            @click="applyRosterFromModal(confirmClear)"
          >
            应用新名单
          </button>
        </div>
        <input
          id="rosterFileInput"
          ref="rosterFileInput"
          type="file"
          accept=".csv,.txt,.tsv,text/csv,text/plain,text/tab-separated-values"
          hidden
          @change="onRosterFilePick"
        />
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { LIMITS } from '@/lib/data'
import { ICONS } from '@/lib/icons'
import { parseRosterText, rosterPreviewText } from '@/lib/roster'
import {
  applyRosterFromModal,
  closeModal,
  confirmModalAction,
  drawerOpen,
  loadRosterFile,
  modal,
  state,
} from '@/stores/lottery'

const modalEl = ref(null)
const rosterFileInput = ref(null)

const parsed = computed(() => parseRosterText(modal.value && modal.value.type === 'roster' ? modal.value.text : ''))
const preview = computed(() =>
  modal.value && modal.value.type === 'roster' ? rosterPreviewText(parsed.value) : '',
)
const hasHistory = computed(() => state.history.length > 0)
const confirmClear = ref(false)
const applyDisabled = computed(
  () =>
    !parsed.value.items.length ||
    (hasHistory.value && !confirmClear.value),
)

let previousFocus = null

function focusInitial() {
  nextTick(() => {
    if (!modalEl.value) return
    if (modal.value && modal.value.type === 'roster') {
      const textarea = modalEl.value.querySelector('#rosterTextarea')
      if (textarea) {
        textarea.focus({ preventScroll: true })
        try {
          textarea.setSelectionRange(textarea.value.length, textarea.value.length)
        } catch {
          /* ignore */
        }
      }
    } else {
      const cancel =
        modalEl.value.querySelector('.modal-cancel') ||
        modalEl.value.querySelector('[aria-label="关闭"]')
      if (cancel) cancel.focus({ preventScroll: true })
      else modalEl.value.focus({ preventScroll: true })
    }
  })
}

onMounted(() => {
  previousFocus = document.activeElement
  focusInitial()
})

watch(
  () => modal.value,
  (next) => {
    confirmClear.value = false
    if (next) focusInitial()
  },
)

onBeforeUnmount(() => {
  const target = previousFocus
  previousFocus = null
  nextTick(() => {
    if (
      target &&
      target.isConnected &&
      !target.closest('[inert]') &&
      target.getClientRects().length
    ) {
      target.focus({ preventScroll: true })
    } else if (drawerOpen.value) {
      const close = document.getElementById('drawerClose')
      if (close) close.focus({ preventScroll: true })
    } else if (state.settings.hostMode) {
      const primary = document.getElementById('primaryBtn')
      if (primary) primary.focus({ preventScroll: true })
    }
  })
})

function pickRosterFile() {
  if (rosterFileInput.value) rosterFileInput.value.click()
}

async function onRosterFilePick(event) {
  const file = event.target.files && event.target.files[0]
  event.target.value = ''
  await loadRosterFile(file)
}

function trapFocus(event) {
  const root = modalEl.value
  if (!root) return
  const focusable = Array.from(
    root.querySelectorAll(
      'button:not([disabled]), a[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((element) => !element.closest('[inert]') && element.getClientRects().length > 0)
  if (!focusable.length) {
    event.preventDefault()
    return
  }
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  const active = document.activeElement
  if (event.shiftKey) {
    if (active === first || !root.contains(active)) {
      event.preventDefault()
      last.focus({ preventScroll: true })
    }
  } else if (active === last || !root.contains(active)) {
    event.preventDefault()
    first.focus({ preventScroll: true })
  }
}
</script>
