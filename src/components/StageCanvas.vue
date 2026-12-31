<template>
  <canvas id="starCanvas" ref="starEl" aria-hidden="true"></canvas>

  <div class="bg-layer" aria-hidden="true">
    <div class="bg-glow bg-glow--accent"></div>
    <div class="bg-glow bg-glow--blue"></div>
    <div class="bg-grid"></div>
    <div class="bg-horizon"></div>
    <div class="bg-grain"></div>
    <div class="bg-vignette"></div>
  </div>

  <canvas id="fxCanvas" ref="fxEl" aria-hidden="true"></canvas>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { initCanvasFx } from '@/composables/useCanvasFx'

const starEl = ref(null)
const fxEl = ref(null)
let cleanup = null

onMounted(() => {
  cleanup = initCanvasFx(starEl.value, fxEl.value)
})

onBeforeUnmount(() => {
  if (cleanup) cleanup()
})
</script>
