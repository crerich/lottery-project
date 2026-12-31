<template>
  <header class="topbar">
    <div class="brand">
      <span class="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 48 48" fill="none">
          <path d="M24 2.6 45.4 24 24 45.4 2.6 24Z" stroke="currentColor" stroke-opacity=".25" stroke-width="1.1" />
          <path d="M24 10.1 37.9 24 24 37.9 10.1 24Z" stroke="currentColor" stroke-width="1.5" />
          <path d="M24 17.7 30.3 24 24 30.3 17.7 24Z" fill="currentColor" />
          <circle cx="24" cy="24" r="1.9" fill="#050A12" />
        </svg>
      </span>
      <div class="brand-copy">
        <div class="brand-word">
          NOVA<span class="brand-slash">/</span><span id="brandEvent">{{ state.event.title || '星核之夜' }}</span>
        </div>
        <div class="brand-sub">ANNUAL GALA · LUCKY DRAW</div>
      </div>
    </div>

    <div class="edition" aria-hidden="true">
      <span class="edition-line"></span>
      <span id="editionText">{{ state.event.edition || '2026 ANNUAL GALA' }}</span>
      <span class="edition-line edition-line--right"></span>
    </div>

    <div class="top-actions">
      <div class="top-stats host-only" aria-label="现场数据">
        <div class="top-stat"><span>候选池</span><strong id="poolCount">{{ poolCount }}</strong></div>
        <div class="top-stat"><span>已加冕</span><strong id="winnerCount">{{ totalDrawn }}</strong></div>
      </div>
      <button
        id="fullscreenBtn"
        class="icon-btn host-only"
        type="button"
        data-action="toggle-fullscreen"
        :aria-label="fullscreenLabel"
        :title="fullscreenLabel"
        @click="toggleFullscreen"
        v-html="ICONS.fullscreen"
      ></button>
      <button
        id="hostToggle"
        class="host-toggle"
        type="button"
        data-action="toggle-host"
        :aria-pressed="state.settings.hostMode ? 'true' : 'false'"
        :aria-label="state.settings.hostMode ? '退出主持模式（H）' : '进入主持模式（H）'"
        title="切换主持模式（H）"
        @click="toggleHostMode"
      >
        <span class="host-toggle-dot" aria-hidden="true"></span>
        <span id="hostToggleLabel">{{ state.settings.hostMode ? '主持中 · 退出' : '主持台' }}</span>
        <kbd>H</kbd>
      </button>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import {
  state,
  eligible,
  totalDrawn,
  fullscreenActive,
  toggleHostMode,
  toggleFullscreen,
} from '@/stores/lottery'
import { ICONS } from '@/lib/icons'

const poolCount = computed(() => eligible.value.length)
const fullscreenLabel = computed(() =>
  fullscreenActive.value ? '退出舞台全屏（F）' : '全屏展示舞台（F）',
)
</script>
