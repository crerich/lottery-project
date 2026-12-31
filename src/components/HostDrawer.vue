<template>
  <div class="drawer-scrim" id="drawerScrim" aria-hidden="true" @click="closeDrawer"></div>

  <aside
    id="drawer"
    ref="drawerEl"
    class="drawer"
    role="dialog"
    aria-modal="true"
    aria-labelledby="drawerTitle"
    :inert="drawerInert"
    :aria-hidden="drawerInert ? 'true' : undefined"
    @keydown.tab="trapFocus"
  >
    <header class="drawer-head">
      <div>
        <div class="eyebrow">HOST CONSOLE / 主持台</div>
        <h2 id="drawerTitle">现场控制台</h2>
      </div>
      <button
        id="drawerClose"
        ref="closeButton"
        class="icon-btn"
        type="button"
        aria-label="关闭控制台（Esc）"
        title="关闭控制台（Esc）"
        @click="closeDrawer"
        v-html="ICONS.x"
      ></button>
    </header>

    <nav class="drawer-tabs" id="drawerTabs" role="tablist" aria-label="控制台分区">
      <button
        v-for="tab in tabItems"
        :id="`tab-${tab.id}`"
        :key="tab.id"
        class="drawer-tab"
        type="button"
        role="tab"
        data-action="switch-tab"
        :data-tab="tab.id"
        aria-controls="drawerBody"
        :aria-selected="drawerTab === tab.id ? 'true' : 'false'"
        :tabindex="drawerTab === tab.id ? 0 : -1"
        @click="onTabClick(tab.id)"
        @keydown.left.prevent="moveTab(-1)"
        @keydown.right.prevent="moveTab(1)"
      >
        {{ tab.label }}<span v-if="tab.count != null" class="tab-count">{{ tab.count }}</span>
      </button>
    </nav>

    <div
      id="drawerBody"
      ref="drawerBody"
      class="drawer-body"
      role="tabpanel"
      :aria-labelledby="`tab-${drawerTab}`"
    >
      <component :is="tabComponents[drawerTab]" />
    </div>

    <footer class="drawer-foot">
      <span>NOVA DRAW ENGINE · 本地运行</span>
      <span><kbd>Esc</kbd> 关闭</span>
    </footer>
  </aside>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { ICONS } from '@/lib/icons'
import PrizesTab from './PrizesTab.vue'
import RosterTab from './RosterTab.vue'
import HistoryTab from './HistoryTab.vue'
import SettingsTab from './SettingsTab.vue'
import {
  closeDrawer,
  drawerOpen,
  drawerTab,
  modal,
  state,
  switchDrawerTab,
} from '@/stores/lottery'

const tabComponents = {
  prizes: PrizesTab,
  roster: RosterTab,
  history: HistoryTab,
  settings: SettingsTab,
}

const drawerEl = ref(null)
const drawerBody = ref(null)
const closeButton = ref(null)
let previousFocus = null

const drawerInert = computed(() => !drawerOpen.value || !!modal.value)

const tabItems = computed(() => [
  { id: 'prizes', label: '奖项' },
  { id: 'roster', label: '名单', count: state.participants.length },
  { id: 'history', label: '记录', count: state.history.length },
  { id: 'settings', label: '设置' },
])

watch(drawerTab, async () => {
  await nextTick()
  if (drawerBody.value) drawerBody.value.scrollTop = 0
})

watch(
  () => drawerOpen.value,
  async (isOpen, wasOpen) => {
    if (isOpen) {
      previousFocus = document.activeElement
      await nextTick()
      if (drawerBody.value) drawerBody.value.scrollTop = 0
      /* 等抽屉完成首帧显示（visibility 过渡开始）后再移交焦点。 */
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          if (drawerOpen.value && !modal.value && closeButton.value) {
            closeButton.value.focus({ preventScroll: true })
          }
        })
      })
      return
    }
    if (!wasOpen) return
    const target = previousFocus
    previousFocus = null
    await nextTick()
    if (
      target &&
      target.isConnected &&
      !target.closest('[inert]') &&
      target.getClientRects().length
    ) {
      target.focus({ preventScroll: true })
    } else if (!drawerOpen.value && state.settings.hostMode) {
      const primary = document.getElementById('primaryBtn')
      if (primary) primary.focus({ preventScroll: true })
    }
  },
)

function focusSelectedTab() {
  nextTick(() => {
    const tab = document.getElementById(`tab-${drawerTab.value}`)
    if (tab) tab.focus({ preventScroll: true })
  })
}

function onTabClick(id) {
  switchDrawerTab(id)
  focusSelectedTab()
}

function moveTab(direction) {
  const index = Math.max(0, tabItems.value.findIndex((tab) => tab.id === drawerTab.value))
  const next = (index + direction + tabItems.value.length) % tabItems.value.length
  switchDrawerTab(tabItems.value[next].id)
  focusSelectedTab()
}

function trapFocus(event) {
  if (!drawerOpen.value || modal.value) return
  const root = drawerEl.value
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
