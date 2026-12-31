<template>
  <button
    id="primaryBtn"
    class="orbit-action host-only"
    :class="`orbit-action--${variant}`"
    type="button"
    data-action="primary"
    :title="primaryInfo.hint"
    :disabled="primaryInfo.disabled"
    @click="handlePrimary"
  >
    <span class="orbit-action__dial" aria-hidden="true">
      <span class="orbit-action__ring"></span>
      <span class="orbit-action__icon" v-html="ICONS[primaryInfo.icon] || ICONS.spark"></span>
    </span>
    <span class="orbit-action__copy">
      <strong>{{ primaryInfo.label }}</strong>
      <small>{{ primaryInfo.hint }}</small>
    </span>
    <kbd>SPACE</kbd>
  </button>
</template>

<script setup>
import { ICONS } from '@/lib/icons'
import { handlePrimary, primaryInfo } from '@/stores/lottery'

defineProps({
  /** hero | scan | lock | finale —— 控制主按钮在不同舞台区域的尺寸与排版。 */
  variant: { type: String, default: 'hero' },
})
</script>
