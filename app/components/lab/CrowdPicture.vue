<!-- app/components/lab/CrowdPicture.vue -->
<!-- A crowd of little people, coloured by how their visit ended. -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { CROWD_COLORS } from '~/utils/crowd'

const props = defineProps<{ /** how many: ran out, left with less, left with as much or more */ parts: readonly number[], perRow?: number }>()
const el = ref<HTMLCanvasElement | null>(null)

function draw(): void {
  const c = el.value
  const x = c?.getContext('2d') ?? null
  if (c === null || x === null || c.clientWidth === 0) return
  const total = props.parts.reduce((a, b) => a + b, 0)
  const width = c.clientWidth
  const per = props.perRow ?? (width > 700 ? 50 : width > 380 ? 40 : 25)
  const size = width / per
  const height = Math.ceil(total / per) * size * 1.15
  const sharp = window.devicePixelRatio || 1
  c.width = Math.round(width * sharp)
  c.height = Math.round(height * sharp)
  x.scale(sharp, sharp)
  const ends = props.parts.map((_, i) => props.parts.slice(0, i + 1).reduce((a, b) => a + b, 0))
  for (let i = 0; i < total; i++) {
    const [mid, top] = [(i % per + 0.5) * size, Math.floor(i / per) * size * 1.15]
    x.fillStyle = CROWD_COLORS[ends.findIndex(e => i < e)]!
    x.beginPath()
    x.arc(mid, top + size * 0.3, size * 0.18, 0, 7)
    x.fill()
    x.beginPath()
    x.arc(mid, top + size * 0.9, size * 0.32, Math.PI, 0)
    x.fill()
  }
}

let watcher: ResizeObserver | null = null
let drawnAt = 0
onMounted(() => {
  draw()
  if (typeof ResizeObserver === 'undefined' || el.value === null) return
  watcher = new ResizeObserver(() => {
    const width = el.value?.clientWidth ?? 0
    if (width !== drawnAt) draw()
    drawnAt = width
  })
  watcher.observe(el.value)
})
onBeforeUnmount(() => watcher?.disconnect())
watch(() => props.parts, draw)
</script>

<template>
  <canvas
    ref="el"
    class="block w-full"
  />
</template>
