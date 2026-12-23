<!-- app/components/cabinet/bally/MechCounter.vue -->
<!-- A mechanical counter: little number drums that roll over like an odometer. -->
<script setup lang="ts">
import { computed } from 'vue'
import { formatCredits } from '~/utils/format'

const props = withDefaults(defineProps<{ value: number, digits?: number }>(), { digits: 5 })
const drums = computed(() => String(Math.max(0, Math.floor(props.value))).padStart(props.digits, '0').split('').map(Number))
</script>

<template>
  <span class="mc">
    <span class="sr-only">{{ formatCredits(Math.floor(value)) }}</span>
    <span
      v-for="(d, i) in drums"
      :key="drums.length - i"
      class="mc-drum"
      aria-hidden="true"
    >
      <span
        class="mc-strip"
        :style="{ transform: `translateY(${-d * 10}%)` }"
      ><i
        v-for="n in 10"
        :key="n"
      >{{ n - 1 }}</i></span>
    </span>
  </span>
</template>

<style scoped>
.mc { display: inline-flex; gap: 3px; padding: 4px 6px; border-radius: 6px; background: #0c0806; box-shadow: inset 0 0 0 2px #6d6353, 0 1px 0 #fff4; }
.mc-drum { position: relative; width: .86em; height: 1.24em; overflow: hidden; border-radius: 2px; background: #efe2bd; }
.mc-drum::after { content: ""; position: absolute; inset: 0; background: linear-gradient(#0009, #0000 30%, #0000 68%, #000a); }
.mc-strip { display: block; }
.mc-strip i { display: block; height: 1.24em; font: 700 1em/1.24 "Courier New", Courier, monospace; text-align: center; color: #1c120a; }
@media (prefers-reduced-motion: no-preference) {
  .mc-strip { transition: transform .7s cubic-bezier(.5, 0, .3, 1.2); }
}
</style>
