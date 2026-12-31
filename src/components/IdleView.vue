<template>
  <div class="idle-view">
    <div class="hero-copy">
      <div class="hero-kicker">
        <span class="kicker-dot"></span>
        <span>{{ copy.kickerEn }}</span>
        <span class="kicker-text">/ {{ copy.kickerZh }}</span>
      </div>
      <h2>{{ firstRound ? '让幸运，' : '下一份幸运，' }}<br /><span class="title-accent">{{ firstRound ? '此刻发生。' : '即将发生。' }}</span></h2>
      <p>{{ copy.desc }}</p>
      <div class="hero-stats">
        <div class="hero-stat"><strong>{{ pad2(eligibleCount) }}</strong><span>此刻候选</span></div>
        <div class="hero-stat"><strong>{{ pad2(pendingPrizes) }}</strong><span>待揭奖项</span></div>
        <div class="hero-stat"><strong>{{ pad2(totalDrawn) }}</strong><span>已加冕</span></div>
      </div>
      <div class="hero-action">
        <PrimaryAction variant="hero" />
      </div>
    </div>
    <OrbCore
      :count-text="pad2(eligibleCount)"
      unit="位候选"
      label="LUCKY CANDIDATES"
      :caption="copy.caption"
    />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import OrbCore from './OrbCore.vue'
import PrimaryAction from './PrimaryAction.vue'
import { eligible, prizeDrawn, state, totalDrawn } from '@/stores/lottery'
import { pad2 } from '@/lib/utils'

const eligibleCount = computed(() => eligible.value.length)
const firstRound = computed(() => state.history.length === 0)
const pendingPrizes = computed(
  () => state.prizes.filter((item) => prizeDrawn(item.id) < item.total).length,
)

const copy = computed(() => {
  const count = eligibleCount.value
  let kickerEn = 'LUCKY SIGNAL READY'
  let kickerZh = '幸运即将发生'
  let desc

  if (!state.prizes.length) {
    kickerEn = 'WAITING FOR PRIZES'
    kickerZh = '待设奖项'
    desc = '还没有设置奖项。请主持人在控制台新增一个奖项，然后开启第一轮抽奖。'
  } else if (count === 0 && state.participants.length === 0) {
    kickerEn = 'AWAITING CANDIDATES'
    kickerZh = '等待候选人'
    desc = '候选名单还是空的。主持人可以在控制台导入名单，让第一位追光者入场。'
  } else if (count === 0) {
    kickerEn = 'AWAITING SIGNAL'
    kickerZh = '等待新的星光'
    desc = '当前没有可抽取的候选人。主持人可开启「允许重复中奖」，或补充新的名单，让星光继续流动。'
  } else if (firstRound.value) {
    desc = `星光已就位。${state.event.title} 的每一位追光者，都在等待与好运相遇。`
  } else {
    desc = `新的幸运正在候场。${state.event.title} 的每一位追光者，都在等待与好运相遇。`
  }

  let caption = 'LUCKY SIGNAL READY · 幸运信号已就绪'
  if (!state.prizes.length) caption = 'WAITING FOR PRIZES · 等待奖项设置'
  else if (!count) caption = 'AWAITING CANDIDATES · 等待新的星光'

  return { kickerEn, kickerZh, desc, caption }
})
</script>
