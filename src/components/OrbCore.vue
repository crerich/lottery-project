<template>
  <div class="core-wrap">
    <div class="core" aria-hidden="true">
      <span class="core-bloom"></span>
      <span class="core-ring ring-ticks"></span>
      <span class="core-ring ring-a"></span>
      <span class="core-ring ring-b"></span>
      <span class="core-ring ring-c"></span>
      <span class="orbit-dot orbit-dot--one"></span>
      <span class="orbit-dot orbit-dot--two"></span>
      <span class="orbit-label orbit-label--a">LUCK IN ORBIT</span>
      <span class="orbit-label orbit-label--b">NOVA · GALA SYSTEM</span>
      <div class="core-sphere">
        <span class="core-count">{{ countText }}</span>
        <span class="core-unit">{{ unit }}</span>
        <span class="core-label">{{ label }}</span>
      </div>
    </div>
    <div class="core-caption">
      <span class="pulse-dot"></span><span>{{ caption }}</span>
    </div>
  </div>
</template>

<script setup>
defineProps({
  countText: { type: String, required: true },
  unit: { type: String, required: true },
  label: { type: String, required: true },
  caption: { type: String, required: true },
})
</script>
