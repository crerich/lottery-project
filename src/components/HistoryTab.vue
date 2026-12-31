<template>
  <div class="tab-intro">
    <div>
      <div class="eyebrow">WINNER ARCHIVE</div>
      <h3>中奖记录</h3>
    </div>
    <button
      class="btn btn-ghost btn-small"
      type="button"
      data-action="export-csv"
      :disabled="!state.history.length"
      @click="exportCsv"
    >
      <span v-html="ICONS.download"></span>导出 CSV
    </button>
  </div>

  <div v-if="!state.history.length" class="empty-state">
    <span v-html="ICONS.spark"></span>
    <strong>等待第一颗幸运星</strong>
    <p>在舞台上按空格键或点击「开始抽奖」，第一轮惊喜即将发生。</p>
  </div>

  <template v-else>
    <div class="history-summary">
      <span>共 <b>{{ state.history.length }}</b> 轮</span>
      <span>已加冕 <b>{{ totalDrawn }}</b> 人次</span>
      <span v-if="state.settings.allowRepeat">允许重复中奖</span>
    </div>
    <div class="history-list">
      <article v-for="round in reversed" :key="round.id" class="history-item">
        <header>
          <div class="history-title">
            <span
              class="prize-dot"
              :style="{
                background: colorOf(round.prizeColor).hex,
                boxShadow: `0 0 8px ${colorOf(round.prizeColor).hex}`,
              }"
            ></span>
            <strong>{{ round.prizeName }}</strong>
            <span class="history-round">ROUND {{ pad2(round.roundNo) }}</span>
          </div>
          <time :datetime="round.at">{{ formatDateTime(round.at) }}</time>
        </header>
        <div class="history-winners">
          <span v-for="winner in round.winners" :key="winner.id || winner.name" class="winner-chip">
            {{ winner.name }}<small v-if="winner.dept">{{ winner.dept }}</small>
          </span>
        </div>
        <button
          v-if="round.id === latestId"
          class="text-link history-undo"
          type="button"
          data-action="undo"
          @click="requestUndo"
        >
          <span v-html="ICONS.undo"></span>撤销本轮
        </button>
      </article>
    </div>
  </template>
</template>

<script setup>
import { computed } from 'vue'
import { colorOf } from '@/lib/data'
import { ICONS } from '@/lib/icons'
import { formatDateTime, pad2 } from '@/lib/utils'
import {
  exportCsv,
  requestUndo,
  state,
  totalDrawn,
} from '@/stores/lottery'

const reversed = computed(() => state.history.slice().reverse())
const latestId = computed(() =>
  state.history.length ? state.history[state.history.length - 1].id : null,
)
</script>
