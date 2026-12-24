<!-- app/components/lab/ChartKeys.vue: what each color and line is, with its number -->
<script setup lang="ts">
import type { ChartKey } from '~/utils/chartScale'

defineProps<{ keys: ChartKey[] }>()
</script>

<template>
  <ul class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-300">
    <li
      v-for="k in keys"
      :key="k.label"
      class="flex items-center gap-1.5"
    >
      <svg
        viewBox="0 0 16 10"
        class="h-2.5 w-4 shrink-0"
        aria-hidden="true"
      >
        <path
          v-if="k.kind === 'box'"
          d="M3,0 h10 v10 h-10 z"
          :fill="k.color"
        />
        <path
          v-else
          d="M0,5 H16"
          :stroke="k.color"
          stroke-width="2.5"
          :stroke-dasharray="k.kind === 'dash' ? '4 2' : undefined"
        />
      </svg>
      {{ k.label }}
      <span
        v-if="k.value"
        class="font-mono text-neutral-100"
      >{{ k.value }}</span>
    </li>
  </ul>
</template>
