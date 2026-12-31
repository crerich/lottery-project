<template>
  <footer class="stage-foot" id="stageFoot">
    <div class="foot-left">
      <span class="foot-dot"></span>NOVA DRAW ENGINE <span class="foot-sep">/</span> SYSTEM ONLINE
    </div>
    <div class="foot-hint host-only">
      <kbd>SPACE</kbd><span>{{ primaryInfo.label }}</span>
    </div>
    <div class="foot-right">
      {{ state.event.edition }} <span class="foot-sep">/</span> {{ state.event.title }}
    </div>
  </footer>
</template>

<script setup>
import { primaryInfo, state } from '@/stores/lottery'
</script>
