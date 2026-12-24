<!-- app/components/lab/ChartFrame.vue -->
<script setup lang="ts">
// Every Sim Lab graph: title, the question it answers, axes, key, the readout that
// follows the pointer (or the arrow keys), and the pop-up that explains it. The
// same numbers are in a table in the pop-up, so nothing depends on pointing.
import { computed, ref, watch } from 'vue'
import type { ChartHelp } from '~/utils/chartHelp'
import { PLOT } from '~/utils/chartScale'
import type { ChartAxis, ChartKey, ChartNumbers, ChartPoint } from '~/utils/chartScale'
import ChartAxes from './ChartAxes.vue'
import ChartKeys from './ChartKeys.vue'

const props = defineProps<{
  title: string
  summary: string
  help: ChartHelp
  x: ChartAxis
  y: ChartAxis
  points: ChartPoint[]
  numbers: ChartNumbers
  keys?: ChartKey[]
  note?: string
}>()
const open = ref(false)
const sections = computed(() => [
  { label: 'Left to right', text: props.help.across },
  { label: 'Bottom to top', text: props.help.up },
  { label: 'Colors and lines', text: props.help.marks },
  { label: 'In your run', text: props.help.yourRun },
  { label: 'Easy to mix up', text: props.help.mixUp }
].filter(r => r.text !== undefined))

const at = ref<number | null>(null)
watch(() => props.points, () => {
  at.value = null
})
const point = computed(() => at.value === null ? null : props.points[at.value] ?? null)
const spoken = computed(() => {
  const p = point.value ?? props.points[0]
  return p === undefined ? '' : `${p.heading}: ${p.rows.map(r => `${r.value} ${r.label}`).join(', ')}`
})

let keyed = false // reading with the keys: a mouse passing over must not wipe it

function follow(e: PointerEvent): void {
  const box = (e.currentTarget as HTMLElement).getBoundingClientRect()
  if (box.width === 0 || props.points.length === 0) return
  const x = (e.clientX - box.left) / box.width * PLOT.W
  let best = 0
  props.points.forEach((p, i) => {
    if (Math.abs(p.x - x) < Math.abs(props.points[best]!.x - x)) best = i
  })
  at.value = best
  keyed = false
}
function leave(e: PointerEvent): void {
  if (e.pointerType !== 'touch' && !keyed) at.value = null // a tapped readout stays until you tap elsewhere
}
function onKey(e: KeyboardEvent): void {
  const last = props.points.length - 1
  const now = at.value ?? 0
  const page = Math.max(1, Math.round(last / 10))
  const to: Record<string, number> = {
    ArrowRight: now + 1, ArrowUp: now + 1, ArrowLeft: now - 1, ArrowDown: now - 1,
    PageUp: now + page, PageDown: now - page, Home: 0, End: last
  }
  if (e.key === 'Escape') at.value = null
  const next = to[e.key]
  if (next === undefined || last < 0) return
  e.preventDefault()
  keyed = true
  at.value = Math.min(last, Math.max(0, next))
}
// beside the line, on whichever side has room
const place = computed(() => {
  const p = point.value
  if (p === null) return {}
  const share = p.x / PLOT.W * 100
  return share > 50 ? { right: `calc(${100 - share}% + 12px)` } : { left: `calc(${share}% + 12px)` }
})
</script>

<template>
  <figure class="rounded-xl bg-neutral-900/70 border border-neutral-800 p-3 space-y-2">
    <figcaption class="space-y-1">
      <div class="flex flex-wrap items-center justify-between gap-2">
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
      </div>
      <p class="text-sm text-neutral-200">
        {{ help.question }}
      </p>
    </figcaption>
    <ChartKeys
      v-if="keys"
      :keys="keys"
    />
    <div class="relative">
      <svg
        :viewBox="`0 0 ${PLOT.W} ${PLOT.H}`"
        class="block w-full h-auto"
        role="img"
        :aria-label="`${title}. ${summary}`"
      >
        <ChartAxes
          :x="x"
          :y="y"
        />
        <slot />
        <g
          v-if="point"
          data-test="chart-cursor"
        >
          <path
            v-if="point.band"
            :d="`M${point.band.x},${PLOT.Y0} h${point.band.w} V${PLOT.Y1} h${-point.band.w} z`"
            fill="#ffffff"
            fill-opacity="0.18"
          />
          <line
            v-else
            :x1="point.x"
            :x2="point.x"
            :y1="PLOT.Y0"
            :y2="PLOT.Y1"
            stroke="#e5e5e5"
            stroke-width="0.75"
          />
          <circle
            v-for="(d, i) in point.dots ?? []"
            :key="i"
            :cx="point.x"
            :cy="d.y"
            r="3"
            :fill="d.color"
            stroke="#0a0a0a"
            stroke-width="1"
          />
        </g>
      </svg>
      <div
        class="absolute inset-0 cursor-crosshair touch-pan-y rounded focus-visible:outline-2 focus-visible:outline-amber-400"
        data-test="chart-reader"
        tabindex="0"
        role="slider"
        :aria-label="`${title}: read the values`"
        aria-valuemin="0"
        :aria-valuemax="Math.max(0, points.length - 1)"
        :aria-valuenow="at ?? 0"
        :aria-valuetext="spoken"
        @pointermove="follow"
        @pointerdown="follow"
        @pointerleave="leave"
        @focus="at ??= 0"
        @blur="at = null"
        @keydown="onKey"
      />
      <div
        v-if="point"
        data-test="chart-readout"
        class="pointer-events-none absolute top-1 z-10 max-w-[62%] rounded-lg border border-neutral-600 bg-neutral-950/95 px-2.5 py-1.5 text-xs shadow-lg"
        :style="place"
        aria-hidden="true"
      >
        <p class="mb-0.5 text-neutral-300">
          {{ point.heading }}
        </p>
        <p
          v-for="(r, i) in point.rows"
          :key="i"
          class="flex items-center gap-1.5 leading-snug text-neutral-300"
        >
          <svg
            v-if="r.color"
            viewBox="0 0 10 4"
            class="h-1 w-2.5 shrink-0"
          >
            <path
              d="M0,2 H10"
              :stroke="r.color"
              stroke-width="4"
              :stroke-dasharray="r.dash ? '4 2' : undefined"
            />
          </svg>
          <span><span class="font-mono font-bold text-neutral-50">{{ r.value }}</span> {{ r.label }}</span>
        </p>
      </div>
    </div>
    <p
      v-if="note"
      data-test="chart-note"
      class="text-xs text-neutral-400"
    >
      {{ note }}
    </p>
    <p class="text-xs text-neutral-400">
      Point at the graph, or tap it, to read any value.
    </p>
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
          class="space-y-4 rounded focus-visible:outline-2 focus-visible:outline-amber-400"
          data-test="chart-help-body"
          tabindex="0"
          role="region"
          :aria-label="`About the graph: ${title}`"
        >
          <svg
            :viewBox="`0 0 ${PLOT.W} ${PLOT.H}`"
            class="w-full h-auto max-h-64 rounded-lg bg-neutral-950/60"
            aria-hidden="true"
          >
            <ChartAxes
              :x="x"
              :y="y"
            />
            <slot />
          </svg>
          <ChartKeys
            v-if="keys"
            :keys="keys"
          />
          <dl class="space-y-3">
            <div
              v-for="r in sections"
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
          <div>
            <h3 class="text-sm font-bold text-amber-400">
              The numbers
            </h3>
            <table
              class="mt-1 w-full text-sm"
              data-test="chart-numbers"
            >
              <thead class="text-left text-neutral-400">
                <tr>
                  <th
                    v-for="(h, i) in numbers.head"
                    :key="h"
                    scope="col"
                    class="py-1 font-normal"
                    :class="i > 0 ? 'pl-3 text-right' : ''"
                  >
                    {{ h }}
                  </th>
                </tr>
              </thead>
              <tbody class="divide-y divide-neutral-800/60">
                <tr
                  v-for="(r, i) in numbers.rows"
                  :key="i"
                >
                  <td
                    v-for="(c, j) in r"
                    :key="j"
                    class="py-1"
                    :class="j > 0 ? 'pl-3 text-right font-mono text-neutral-100' : 'text-neutral-200'"
                  >
                    {{ c }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>
    </UModal>
  </figure>
</template>
