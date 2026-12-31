<template>
  <div
    class="draw-view orbit-draw"
    :class="isRolling ? 'is-scanning' : 'is-locked'"
    :data-mode="mode"
    :data-count-class="layout.cls"
    :style="{ '--cols': layout.cols }"
  >
    <OrbitArena
      :phase="isRolling ? 'scan' : 'lock'"
      :particle-count="particleCount"
      :accent="accentHex"
      :accent2="accentSecond"
    />

    <template v-if="isRolling">
      <div class="orbit-scan">
        <div class="scan-hud scan-hud--tl">
          <span>STAR TRACK ARRAY</span><strong>星轨阵列 / 01</strong>
        </div>
        <div class="scan-hud scan-hud--tr">
          <span>SIGNAL POOL</span>
          <strong>{{ pad2(eligibleCount) }}<small>候选</small></strong>
        </div>
        <div class="scan-hud scan-hud--bl">
          <span>ENTROPY SOURCE</span><strong>CSPRNG · ACTIVE</strong>
        </div>
        <div class="scan-hud scan-hud--br">
          <span>ORBIT PHASE</span>
          <strong>
            SCANNING
            <i class="scan-ellipsis" aria-hidden="true"><b></b><b></b><b></b></i>
          </strong>
        </div>

        <div class="scan-core">
          <div class="scan-reticle" aria-hidden="true">
            <span class="reticle-ring reticle-ring--a"></span>
            <span class="reticle-ring reticle-ring--b"></span>
            <span class="reticle-ring reticle-ring--c"></span>
            <span class="reticle-axis reticle-axis--x"></span>
            <span class="reticle-axis reticle-axis--y"></span>
            <span class="reticle-sweep"></span>
          </div>
          <div class="scan-copy">
            <div class="scan-kicker">
              <span class="live-dot"></span> ORBITAL SCAN <em>/ 星轨扫描</em>
            </div>
            <div class="scan-number">
              <strong>{{ pad2(count) }}</strong><span>席<small>STARS</small></span>
            </div>
            <div class="scan-note">
              正在从 {{ pad2(eligibleCount) }} 个候选信号中<br />锁定本轮幸运星
            </div>
            <div class="scan-progress" aria-hidden="true"><i></i></div>
            <PrimaryAction variant="scan" />
          </div>
        </div>
      </div>

      <div class="draw-caption scan-caption">
        <div class="caption-status">
          <span class="caption-indicator"></span><span>SIGNAL SCANNING</span>
        </div>
        <div class="caption-text">
          星轨扫描中 <span class="caption-sep">·</span> 正在捕捉 {{ pad2(count) }} 个幸运坐标
        </div>
      </div>
    </template>

    <template v-else>
      <div class="star-lock">
        <div class="star-lock-head">
          <span class="lock-title"><i></i>STAR TRACK LOCKED <em>/ 星轨已锁定</em></span>
          <div class="lock-head-right">
            <span class="lock-meta">本轮 {{ pad2(count) }} 位 <span class="lock-meta-sep">/</span> 坐标已写入</span>
            <PrimaryAction variant="lock" />
          </div>
        </div>

        <div class="star-grid" role="list" aria-label="本轮中奖名单">
          <article
            v-for="(person, index) in nodes"
            :key="index"
            class="star-node"
            :style="{ '--i': index }"
            role="listitem"
          >
            <span class="node-orbit node-orbit--a" aria-hidden="true"></span>
            <span class="node-orbit node-orbit--b" aria-hidden="true"></span>
            <span class="node-flare" aria-hidden="true"></span>
            <span class="node-star" aria-hidden="true" v-html="ICONS.spark"></span>

            <div class="node-head">
              <span class="node-index">STAR {{ pad2(index + 1) }}</span>
              <span class="node-lock"><i></i>LOCKED</span>
            </div>

            <span class="node-name" :class="nameSizeClass(person.name)">
              {{ person.name || '—' }}
            </span>

            <div class="node-foot">
              <span class="node-dept">{{ person.dept || 'NOVA GUEST' }}</span>
              <span class="node-coord" aria-hidden="true">{{ nodeCoord(index) }}</span>
            </div>
          </article>
        </div>
      </div>

      <div class="draw-caption">
        <div class="caption-status">
          <span class="caption-indicator"></span><span>STAR TRACK LOCKED</span>
        </div>
        <div class="caption-text">
          星轨已锁定 <span class="caption-sep">·</span> 本轮 {{ pad2(count) }} 位幸运星
          <span class="caption-sep">·</span> {{ formatClock(revealedAt) }}
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import OrbitArena from './OrbitArena.vue'
import PrimaryAction from './PrimaryAction.vue'
import { ICONS } from '@/lib/icons'
import { formatClock, nameSizeClass, pad2 } from '@/lib/utils'
import {
  accentColor,
  eligible,
  lastReveal,
  rolling,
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
const nodes = computed(() => (lastReveal.value ? lastReveal.value.winners : []))
const layout = computed(() => countLayout(Math.max(1, count.value)))
const eligibleCount = computed(() => eligible.value.length)
const revealedAt = computed(() => (lastReveal.value ? lastReveal.value.at : ''))
const accentHex = computed(() => accentColor.value.hex)
const accentSecond = computed(() => accentColor.value.second)

/* 星轨数量不受揭晓前后候选池变化影响，保持整场视觉连续。 */
const particleCount = computed(() =>
  Math.min(104, Math.max(32, state.participants.length)),
)

const GREEK = ['α', 'β', 'γ', 'δ', 'ε', 'ζ', 'η', 'θ']

function nodeCoord(index) {
  return `${GREEK[index % GREEK.length]}-${pad2(index + 1)}`
}
</script>
