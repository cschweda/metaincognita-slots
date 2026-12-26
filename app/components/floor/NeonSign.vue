<!-- app/components/floor/NeonSign.vue -->
<!-- Bent glass tubes that hum and now and then stutter. Decoration: the page says it in text. -->
<script setup lang="ts">
import { computed } from 'vue'
import { neon } from '~/components/cabinet/bally/roomArt'

const props = defineProps<{ words: string }>()
const sign = computed(() => neon(props.words))
</script>

<template>
  <!-- eslint-disable vue/no-v-html -->
  <svg
    class="neon"
    :viewBox="`-24 -24 ${sign.w + 48} 118`"
    aria-hidden="true"
  >
    <g
      class="glow"
      v-html="sign.d"
    />
    <g
      class="tube"
      v-html="sign.d"
    />
  </svg>
  <!-- eslint-enable vue/no-v-html -->
</template>

<style scoped>
.neon { display: block; width: 100%; overflow: visible; fill: none; stroke-linecap: round; stroke-linejoin: round; }
.glow { stroke: #ff4a1a; stroke-width: 13; opacity: .75; filter: blur(9px); }
.tube { stroke: #ffe6cc; stroke-width: 5; filter: drop-shadow(0 0 3px #ff6a3a); }
@media (prefers-reduced-motion: no-preference) {
  .neon { animation: buzz 7s infinite; }
}
@keyframes buzz { 0%, 91%, 94%, 97%, 100% { opacity: 1; } 92%, 96% { opacity: .5; } }
</style>
