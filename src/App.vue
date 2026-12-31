<template>
  <div
    class="app"
    :class="{
      'host-mode': state.settings.hostMode,
      'drawer-open': drawerOpen,
      'presentation-mode': presentationMode,
    }"
    :data-mode="state.ui.mode"
    :style="accentVars"
  >
    <StageCanvas />
    <TopBar />
    <StageView />
    <HostDock />
    <HostDrawer />
    <AppModal v-if="modal" />
    <ToastStack />
    <div id="globalLive" class="sr-only" aria-live="polite">{{ announcement }}</div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, watch } from 'vue'
import AppModal from './components/AppModal.vue'
import HostDock from './components/HostDock.vue'
import HostDrawer from './components/HostDrawer.vue'
import StageCanvas from './components/StageCanvas.vue'
import StageView from './components/StageView.vue'
import ToastStack from './components/ToastStack.vue'
import TopBar from './components/TopBar.vue'
import {
  accentColor,
  announcement,
  boot,
  closeDrawer,
  closeModal,
  drawerOpen,
  fullscreenActive,
  handlePrimary,
  modal,
  persistNow,
  primaryInfo,
  showToast,
  sound,
  soundCall,
  state,
  syncFullscreenState,
  toggleFullscreen,
  toggleHostMode,
  toggleSound,
} from '@/stores/lottery'

const accentVars = computed(() => {
  const color = accentColor.value
  return {
    '--accent': color.hex,
    '--accent-2': color.second,
    '--accent-rgb': color.rgb,
  }
})

/** 浏览器全屏时收起外壳，只保留抽奖舞台。 */
const presentationMode = computed(() => fullscreenActive.value)

watch(
  () => state.event.title,
  (title) => {
    document.title = `${title || '星核之夜'} · 年会抽奖`
  },
  { immediate: true },
)

function onKeyDown(event) {
  const key = event.key
  const target = event.target instanceof Element ? event.target : null

  if (key === 'Escape') {
    if (modal.value) {
      event.preventDefault()
      closeModal()
      return
    }
    if (drawerOpen.value) {
      event.preventDefault()
      closeDrawer()
      return
    }
    if (document.fullscreenElement) {
      event.preventDefault()
      document.exitFullscreen?.().catch(() => {})
      return
    }
  }

  if (modal.value || drawerOpen.value) return

  const editing =
    target && (target.matches('input, textarea, select') || target.isContentEditable)
  if (editing) return
  if (event.metaKey || event.ctrlKey || event.altKey) return

  if (event.code === 'Space' || key === ' ') {
    if (event.repeat) {
      event.preventDefault()
      return
    }
    if (!state.settings.hostMode) return
    event.preventDefault()
    handlePrimary()
    return
  }

  if (event.repeat) return
  const lower = key.length === 1 ? key.toLowerCase() : key
  if (lower === 'h') {
    event.preventDefault()
    toggleHostMode()
  } else if (lower === 'f') {
    event.preventDefault()
    toggleFullscreen()
  } else if (lower === 'm') {
    event.preventDefault()
    toggleSound()
  }
}

function unlockAudio() {
  if (state.settings.sound) soundCall('unlock')
}

/**
 * 统一处理界面点击音效，并在指针点击后释放次级按钮焦点，
 * 使主持人接下来按空格仍然能触发主操作。
 */
function onDocumentClick(event) {
  const rawTarget = event.target instanceof Element ? event.target : null
  const button = rawTarget ? rawTarget.closest('button') : null
  if (!button || button.disabled) return

  if (button.id !== 'primaryBtn') soundCall('click')

  if (event.detail > 0 && button.id !== 'primaryBtn' && !button.closest('#modal, #drawer')) {
    window.requestAnimationFrame(() => {
      if (button.isConnected && document.activeElement === button) button.blur()
    })
  }
}

function onFullscreenChange() {
  syncFullscreenState()
}

function onVisibilityChange() {
  if (document.hidden) persistNow()
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keydown', unlockAudio, true)
  window.addEventListener('pointerdown', unlockAudio, { capture: true, passive: true })
  document.addEventListener('click', onDocumentClick, true)
  document.addEventListener('fullscreenchange', onFullscreenChange)
  document.addEventListener('visibilitychange', onVisibilityChange)
  syncFullscreenState()
  persistNow()

  if (boot.restoredBadState) showToast('上次保存的数据无法读取，已载入演示数据', 2800)
  if (boot.storageUnavailable) {
    showToast('当前浏览器无法使用本地存储，刷新后数据将丢失', 3400)
  }

  window.__novaDebug = {
    getState: () => JSON.parse(JSON.stringify(state)),
    getPrimaryInfo: () => primaryInfo.value,
    sound,
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('keydown', unlockAudio, true)
  window.removeEventListener('pointerdown', unlockAudio, true)
  document.removeEventListener('click', onDocumentClick, true)
  document.removeEventListener('fullscreenchange', onFullscreenChange)
  document.removeEventListener('visibilitychange', onVisibilityChange)
})
</script>
