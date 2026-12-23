<!-- app/components/floor/MachineScreen.vue -->
<!-- A machine's lit screen as seen from the floor. Decoration only. -->
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { FloorArt } from './floorArt'

const props = defineProps<{ art: FloorArt }>()
const el = ref<HTMLCanvasElement | null>(null)
onMounted(() => {
  const scene = props.art.scene
  const c = el.value?.getContext('2d') ?? null
  if (scene === undefined || el.value === null || c === null) return
  // painted once, at card size: a still postcard of the machine's world
  const k = el.value.width / scene.w
  c.setTransform(k, 0, 0, k, -scene.x * k, -scene.y * k)
  scene.paint(c)
})
</script>

<template>
  <span
    class="ms"
    :class="[`is-${art.era}`, { 'is-turning': art.turns }]"
    aria-hidden="true"
  >
    <canvas
      v-if="art.scene"
      ref="el"
      width="720"
      height="450"
      class="ms-scene"
    />
    <img
      v-else
      :src="art.backdrop"
      alt=""
      class="ms-scene"
    >
    <img
      v-for="(s, i) in art.sides"
      :key="i"
      :src="s"
      alt=""
      class="ms-side"
    >
    <img
      :src="art.hero"
      alt=""
      class="ms-hero"
    >
    <span class="ms-glass" />
  </span>
</template>

<style scoped>
.ms { position: relative; display: block; overflow: hidden; container-type: size; }
.ms img { max-width: none; }
.ms-scene { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.ms-hero { position: absolute; left: 50%; top: 50%; width: 84cqh; height: 84cqh; margin: -42cqh; filter: drop-shadow(0 5px 10px #0009); }
.ms-side { position: absolute; bottom: 5cqh; left: 3cqw; width: 44cqh; height: 44cqh; filter: drop-shadow(0 4px 6px #0009); transform: rotate(-9deg); }
.ms-side + .ms-side { left: auto; right: 3cqw; transform: rotate(9deg); }
.ms-glass { position: absolute; inset: 0; background: linear-gradient(115deg, #ffffff3d, #fff0 28%, #fff0 70%, #ffffff1a); box-shadow: inset 0 0 26px #000b; }
.is-vintage .ms-scene, .is-vintage img { filter: saturate(.75) sepia(.2); }
.is-vintage .ms-glass { background: linear-gradient(115deg, #fff4d42e, #fff0 30%), radial-gradient(circle, #0000 45%, #2a180899); }
@media (prefers-reduced-motion: no-preference) {
  .ms-hero { animation: ms-bob 3.2s ease-in-out infinite alternate; transition: scale .25s; }
  .is-turning .ms-hero { animation: ms-turn 26s linear infinite; }
  .is-vintage .ms-hero { animation: none; }
}
@keyframes ms-bob { from { transform: translateY(2.5%) rotate(-2deg); } to { transform: translateY(-2.5%) rotate(2deg); } }
@keyframes ms-turn { to { transform: rotate(360deg); } }
</style>
