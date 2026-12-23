<!-- app/components/cabinet/CabinetStage.vue -->
<!-- A fixed-size cabinet scaled to its space. Below 700px it switches to the
     compact size, where the controls stack under the reels. -->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useTheater } from '~/composables/useTheater'

interface Size { w: number, h: number }
const props = defineProps<{ wide: Size, compact: Size }>()

/** how far a cabinet may grow past its natural size on a big screen */
const MAX_SCALE = 1.6

/** the share of the space a cabinet may fill, so its background always shows around it */
const FILL = 0.94

/** nav, tab bar and toolbar around the cabinet: keep Spin above the fold */
const PAGE_CHROME = 124

const { active } = useTheater()
const host = ref<HTMLElement | null>(null)
const avail = ref({ w: 0, h: 0 })
let ro: ResizeObserver | null = null
function measure(): void {
  avail.value = { w: host.value?.parentElement?.clientWidth ?? 0, h: window.innerHeight }
}
onMounted(() => {
  measure()
  if (typeof ResizeObserver !== 'undefined' && host.value?.parentElement) {
    ro = new ResizeObserver(measure)
    ro.observe(host.value.parentElement)
  }
  window.addEventListener('resize', measure)
})
onBeforeUnmount(() => {
  ro?.disconnect()
  window.removeEventListener('resize', measure)
})

const isCompact = computed(() => {
  const w = active.value ? window.innerWidth : avail.value.w
  return w > 0 && w < 700
})
const size = computed(() => isCompact.value ? props.compact : props.wide)
const scale = computed(() => {
  // Theater does its own scaling from the natural size.
  if (active.value || avail.value.w === 0) return 1
  const byWidth = avail.value.w / size.value.w
  if (isCompact.value) return byWidth
  return Math.min(MAX_SCALE, byWidth * FILL, Math.max(0.6, (avail.value.h - PAGE_CHROME) * FILL / size.value.h))
})
/** in the page, the space left under a cabinet stays background, not panels */
const height = computed(() => size.value.h * scale.value / (active.value || isCompact.value ? 1 : FILL))
</script>

<template>
  <div
    ref="host"
    class="cs-host"
    :style="{ width: active ? `${size.w}px` : '100%', height: `${height}px` }"
  >
    <div
      class="cs-stage"
      :class="{ 'is-compact': isCompact }"
      :style="{ width: `${size.w}px`, height: `${size.h}px`, transform: `translateX(-50%) scale(${scale})` }"
    >
      <slot
        :compact="isCompact"
        :size="size"
      />
    </div>
  </div>
</template>

<style scoped>
.cs-host { position: relative; }
.cs-stage { position: absolute; left: 50%; top: 0; transform-origin: 50% 0; }
</style>
