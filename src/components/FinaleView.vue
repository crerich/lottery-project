<template>
  <div class="idle-view finale-view">
    <div class="hero-copy">
      <div class="hero-kicker">
        <span class="kicker-dot"></span>
        <span>THE NIGHT IS YOURS</span>
        <span class="kicker-text">/ 荣耀收官</span>
      </div>
      <h2>星光满载，<br /><span class="title-accent">圆满收官。</span></h2>
      <p>{{ desc }}</p>
      <div class="hero-stats">
        <div class="hero-stat"><strong>{{ pad2(totalDrawn) }}</strong><span>幸运星</span></div>
        <div class="hero-stat"><strong>{{ pad2(state.history.length) }}</strong><span>心跳轮次</span></div>
        <div class="hero-stat"><strong>{{ pad2(state.prizes.length) }}</strong><span>奖项</span></div>
      </div>
      <div class="finale-prizes" aria-label="各奖项中奖概览">
        <span
          v-for="prize in state.prizes"
          :key="prize.id"
          class="finale-pill"
          :style="{ '--pill-color': colorOf(prize.color).hex }"
        >
          <i></i>{{ prize.name }} <b>× {{ prizeDrawn(prize.id) }}</b>
        </span>
      </div>
      <div class="hero-action">
        <PrimaryAction variant="finale" />
      </div>
    </div>
    <OrbCore
      :count-text="pad2(totalDrawn)"
      unit="位幸运星"
      label="LUCKY STARS"
      caption="THE NIGHT IS YOURS · 圆满收官"
    />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import OrbCore from './OrbCore.vue'
import PrimaryAction from './PrimaryAction.vue'
import { colorOf } from '@/lib/data'
import { pad2 } from '@/lib/utils'
import { prizeDrawn, state, totalDrawn } from '@/stores/lottery'

const desc = computed(
  () =>
    `从 ${state.participants.length} 位追光者中，${totalDrawn.value} 位幸运星已全部诞生。` +
    `${state.event.title} 因你们而闪耀，愿今夜的星光，照亮新一年的每一程。`,
)
</script>
