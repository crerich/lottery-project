<template>
  <div class="toast-stack" id="toastStack" aria-live="polite" aria-atomic="false">
    <div
      v-for="toast in toasts"
      :id="`toast-${toast.id}`"
      :key="toast.id"
      class="toast"
      :class="{ 'is-leaving': toast.leaving }"
    >
      {{ toast.message }}
    </div>
  </div>
</template>

<script setup>
import { toasts } from '@/stores/lottery'
</script>
