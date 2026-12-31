<template>
  <main class="stage" id="stage" aria-label="抽奖舞台">
    <div v-if="mode !== 'finale'" id="stageHead">
      <StageHead />
    </div>
    <div class="stage-display" id="stageDisplay">
      <FinaleView v-if="mode === 'finale'" />
      <DrawView v-else-if="mode === 'rolling' || mode === 'revealed'" />
      <IdleView v-else />
    </div>
    <StageFoot />
  </main>
</template>

<script setup>
import { computed } from 'vue'
import DrawView from './DrawView.vue'
import FinaleView from './FinaleView.vue'
import IdleView from './IdleView.vue'
import StageFoot from './StageFoot.vue'
import StageHead from './StageHead.vue'
import { state } from '@/stores/lottery'

const mode = computed(() => state.ui.mode)
</script>
