<!-- app/components/lab/ChartFrame.vue -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ChartHelp } from '~/utils/chartHelp'

const props = defineProps<{ title: string, summary: string, help: ChartHelp }>()
const open = ref(false)
const rows = computed(() => [
  { label: 'Left to right', text: props.help.across },
  { label: 'Bottom to top', text: props.help.up },
  { label: 'Colors and lines', text: props.help.marks },
  { label: 'In your run', text: props.help.yourRun },
  { label: 'Easy to mix up', text: props.help.mixUp }
].filter(r => r.text !== undefined))
</script>

<template>
  <figure class="rounded-xl bg-neutral-900/70 border border-neutral-800 p-3 space-y-2">
    <figcaption class="flex flex-wrap items-center justify-between gap-2">
      <span class="text-xs uppercase tracking-widest text-neutral-400">{{ title }}</span>
      <UButton
        size="xs"
        color="primary"
        variant="soft"
        icon="i-lucide-circle-help"
        data-test="chart-help"
        :aria-label="`How do I read this? ${title}`"
        @click="open = true"
      >
        How do I read this?
      </UButton>
    </figcaption>
    <svg
      viewBox="0 0 320 170"
      class="w-full h-auto"
      role="img"
      :aria-label="`${title}. ${summary}`"
    >
      <slot />
    </svg>
    <p class="sr-only">
      {{ summary }}
    </p>
    <UModal
      v-model:open="open"
      :title="`How to read: ${title}`"
      :description="help.question"
      :ui="{ content: 'max-w-2xl' }"
    >
      <template #body>
        <div
          class="space-y-4"
          data-test="chart-help-body"
        >
          <svg
            viewBox="0 0 320 170"
            class="w-full h-auto max-h-64 rounded-lg bg-neutral-950/60"
            aria-hidden="true"
          >
            <slot />
          </svg>
          <dl class="space-y-3">
            <div
              v-for="r in rows"
              :key="r.label"
            >
              <dt class="text-sm font-bold text-amber-400">
                {{ r.label }}
              </dt>
              <dd class="text-sm leading-relaxed text-neutral-200">
                {{ r.text }}
              </dd>
            </div>
          </dl>
        </div>
      </template>
    </UModal>
  </figure>
</template>
