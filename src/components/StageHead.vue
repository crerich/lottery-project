<template>
  <header v-if="!prize" class="stage-head">
    <div class="sh-left">
      <div class="over-line"><span class="signal"><i></i>WAITING FOR PRIZES</span></div>
      <div class="prize-heading"><h1>待设奖项</h1></div>
    </div>
  </header>

  <header v-else class="stage-head">
    <div class="sh-left">
      <div class="over-line">
        <span class="signal"><i></i>{{ status }}</span>
        <span class="over-sep">/</span>
        <span>ROUND {{ pad2(round.no) }} <span class="over-total">OF {{ pad2(round.total) }}</span></span>
        <span class="over-sep">/</span>
        <span class="over-prize">PRIZE {{ pad2(prizeIndex) }} / {{ pad2(state.prizes.length) }}</span>
      </div>
      <div class="prize-heading">
        <h1>{{ prize.name }}</h1>
        <span class="round-chip">本轮抽取 <b>{{ countText }}</b><span>{{ countUnit }}</span></span>
      </div>
    </div>
    <div class="sh-right">
      <div class="prize-stat">
        <span class="stat-k">已揭晓 / DRAWN</span>
        <strong>{{ pad2(drawn) }}<small> / {{ pad2(prize.total) }}</small></strong>
      </div>
      <div
        class="prize-progress"
        role="progressbar"
        :aria-label="`${prize.name} 抽奖进度`"
        aria-valuemin="0"
        :aria-valuemax="prize.total"
        :aria-valuenow="Math.min(drawn, prize.total)"
      >
        <i :style="{ width: `${pct}%` }"></i>
      </div>
      <div class="prize-left">余下 <b>{{ remaining }}</b> 席</div>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import {
  activePrize,
  allDone,
  lastReveal,
  prizeDrawn,
  rolling,
  roundInfo,
  state,
  upcomingCount,
} from '@/stores/lottery'
import { pad2 } from '@/lib/utils'

const prize = activePrize
const round = roundInfo

const drawn = computed(() => (prize.value ? prizeDrawn(prize.value.id) : 0))
const remaining = computed(() => (prize.value ? Math.max(0, prize.value.total - drawn.value) : 0))
const pct = computed(() =>
  prize.value && prize.value.total > 0
    ? Math.min(100, Math.round((drawn.value / prize.value.total) * 100))
    : 0,
)
const prizeIndex = computed(() =>
  prize.value ? state.prizes.findIndex((item) => item.id === prize.value.id) + 1 : 0,
)

const roundCount = computed(() => {
  const mode = state.ui.mode
  if (mode === 'rolling') return rolling.value ? rolling.value.count : 0
  if (mode === 'revealed') return lastReveal.value ? lastReveal.value.winners.length : 0
  return upcomingCount(prize.value)
})

const countText = computed(() => (roundCount.value > 0 ? pad2(roundCount.value) : '—'))
const countUnit = computed(() => (roundCount.value > 0 ? '位' : '待定'))

const status = computed(() => {
  if (!prize.value) return 'WAITING FOR PRIZES'
  const mode = state.ui.mode
  if (mode === 'rolling') return 'SIGNAL SCANNING'
  if (mode === 'revealed') {
    if (allDone.value) return 'FINAL ROUND COMPLETE'
    return drawn.value >= prize.value.total ? 'PRIZE COMPLETE' : 'LUCKY SIGNAL LOCKED'
  }
  if (drawn.value >= prize.value.total) return 'PRIZE COMPLETE'
  return 'READY TO DRAW'
})
</script>
