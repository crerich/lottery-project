<template>
  <footer class="host-dock host-only" id="hostDock" aria-label="主持人控制台">
    <div class="dock-prize">
      <span class="dock-prize-label">
        <template v-if="isFinale">抽奖已收官 <em>· ALL DRAWN</em></template>
        <template v-else>当前奖项 <em>· CURRENT PRIZE</em></template>
      </span>
      <div class="dock-prize-select">
        <span class="dock-prize-dot" aria-hidden="true"></span>
        <select
          id="dockPrizeSelect"
          aria-label="切换当前奖项"
          :disabled="!canSelect"
          :value="selectValue"
          @change="onPrizeChange"
        >
          <template v-if="!state.prizes.length">
            <option value="">暂无奖项</option>
          </template>
          <template v-else-if="isFinale">
            <option value="">全部奖项 · 已收官</option>
          </template>
          <template v-else>
            <option
              v-for="option in prizeOptions"
              :key="option.id"
              :value="option.id"
              :disabled="option.disabled"
            >
              {{ option.text }}
            </option>
          </template>
        </select>
        <span class="dock-prize-chevron" aria-hidden="true" v-html="ICONS.chevDown"></span>
      </div>
    </div>

    <button
      id="primaryBtn"
      class="primary-btn"
      type="button"
      data-action="primary"
      :title="primaryInfo.hint"
      :disabled="primaryInfo.disabled"
      @click="handlePrimary"
    >
      <span class="primary-icon" aria-hidden="true" v-html="ICONS[primaryInfo.icon] || ICONS.spark"></span>
      <span class="primary-copy">
        <strong>{{ primaryInfo.label }}</strong>
        <small>{{ primaryInfo.hint }}</small>
      </span>
      <kbd>SPACE</kbd>
    </button>

    <div class="dock-tools">
      <button
        class="dock-tool"
        type="button"
        data-tool="console"
        data-action="open-drawer"
        aria-label="打开主持控制台"
        title="主持控制台"
        @click="openDrawer()"
      >
        <span v-html="ICONS.sliders"></span><span class="dock-tool-label">控制台</span>
      </button>
      <button
        class="dock-tool"
        type="button"
        data-action="undo"
        aria-label="撤销上一轮"
        title="撤销上一轮"
        :disabled="undoDisabled"
        @click="requestUndo"
      >
        <span v-html="ICONS.undo"></span><span class="dock-tool-label">撤销</span>
      </button>
      <button
        class="dock-tool"
        :class="{ 'is-on': state.settings.sound }"
        type="button"
        data-action="toggle-sound"
        :aria-pressed="state.settings.sound ? 'true' : 'false'"
        :aria-label="state.settings.sound ? '关闭抽奖音效（M）' : '开启抽奖音效（M）'"
        :title="state.settings.sound ? '关闭抽奖音效（M）' : '开启抽奖音效（M）'"
        @click="toggleSound"
      >
        <span v-html="state.settings.sound ? ICONS.volumeOn : ICONS.volumeOff"></span>
        <span class="dock-tool-label">{{ state.settings.sound ? '音效' : '静音' }}</span>
      </button>
    </div>
  </footer>
</template>

<script setup>
import { computed } from 'vue'
import { ICONS } from '@/lib/icons'
import {
  allDone,
  handlePrimary,
  openDrawer,
  primaryInfo,
  prizeDrawn,
  requestUndo,
  selectPrize,
  state,
  toggleSound,
} from '@/stores/lottery'

const isFinale = computed(() => state.ui.mode === 'finale')
const canSelect = computed(
  () => state.prizes.length > 0 && state.ui.mode !== 'rolling' && !allDone.value,
)
const selectValue = computed(() => {
  if (isFinale.value || !state.prizes.length) return ''
  return state.activePrizeId || ''
})
const prizeOptions = computed(() =>
  state.prizes.map((prize) => {
    const done = prizeDrawn(prize.id) >= prize.total
    return {
      id: prize.id,
      disabled: done && prize.id !== state.activePrizeId,
      text: `${prize.name} · ${done ? '已抽完' : `余 ${Math.max(0, prize.total - prizeDrawn(prize.id))}`}`,
    }
  }),
)
const undoDisabled = computed(
  () => state.ui.mode === 'rolling' || state.history.length === 0,
)

function onPrizeChange(event) {
  selectPrize(event.target.value)
  event.target.blur()
}
</script>
