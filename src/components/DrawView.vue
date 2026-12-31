<template>
  <div
    class="draw-view"
    :data-mode="mode"
    :data-count-class="layout.cls"
    :style="{ '--cols': layout.cols }"
  >
    <div
      id="ticketGrid"
      class="ticket-grid"
      :aria-hidden="isRolling ? 'true' : null"
      :role="isRolling ? null : 'list'"
      :aria-label="isRolling ? null : '本轮中奖名单'"
    >
      <article
        v-for="(person, index) in tickets"
        :key="index"
        class="ticket"
        :class="isRolling ? 'ticket--rolling' : 'is-winner'"
        :style="{ '--i': index }"
        :role="isRolling ? 'presentation' : 'listitem'"
      >
        <span class="ticket-no">{{ pad2(index + 1) }}</span>
        <span class="ticket-seal" aria-hidden="true" v-html="ICONS.spark"></span>
        <span class="ticket-name" :class="nameSizeClass(person.name)">
          {{ person.name || '—' }}
        </span>
        <span class="ticket-dept">
          <span class="ticket-dept-text">{{ person.dept || 'NOVA GUEST' }}</span>
        </span>
      </article>
    </div>

    <div class="draw-caption">
      <div class="caption-status">
        <span class="caption-indicator"></span>
        <span>{{ isRolling ? 'SIGNAL SCANNING' : 'LUCKY SIGNAL LOCKED' }}</span>
      </div>
      <div class="caption-text">
        <template v-if="isRolling">
          正在从 {{ eligible.length }} 位候选中捕捉幸运信号…
        </template>
        <template v-else>
          本轮 {{ count }} 位幸运星已就位 <span class="caption-sep">·</span>
          {{ formatClock(revealedAt) }}
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { ICONS } from '@/lib/icons'
import { formatClock, nameSizeClass, pad2 } from '@/lib/utils'
import {
  eligible,
  lastReveal,
  rolling,
  rollingSlots,
  state,
} from '@/stores/lottery'

function countLayout(total) {
  if (total <= 1) return { cls: 'one', cols: 1 }
  if (total === 2) return { cls: 'two', cols: 2 }
  if (total === 3) return { cls: 'trio', cols: 3 }
  if (total === 4) return { cls: 'four', cols: 2 }
  if (total === 5) return { cls: 'five', cols: 6 }
  if (total <= 6) return { cls: 'six', cols: 3 }
  if (total <= 12) return { cls: 'twelve', cols: 4 }
  return { cls: 'twenty', cols: 5 }
}

const mode = computed(() => state.ui.mode)
const isRolling = computed(() => mode.value === 'rolling')
const count = computed(() => {
  if (isRolling.value) return rolling.value ? rolling.value.count : 0
  return lastReveal.value ? lastReveal.value.winners.length : 0
})
const tickets = computed(() => {
  if (isRolling.value) return rollingSlots.value
  return lastReveal.value ? lastReveal.value.winners : []
})
const layout = computed(() => countLayout(Math.max(1, count.value)))
const revealedAt = computed(() =>
  lastReveal.value ? lastReveal.value.at : new Date().toISOString(),
)
</script>
