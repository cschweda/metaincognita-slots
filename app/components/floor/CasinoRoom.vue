<!-- app/components/floor/CasinoRoom.vue -->
<!-- The casino you walk into: stays put while the machines scroll past. -->
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useStageLoop } from '~/composables/useStageLoop'
import { sizedContext } from '~/utils/sizedContext'
import { drawLights, paintRoom, ROOM } from './casinoRoom'

const room = ref<HTMLCanvasElement | null>(null)
const lights = ref<HTMLCanvasElement | null>(null)
useStageLoop(lights, (t) => {
  // soft light needs few pixels: half size, stretched by the page
  const c = lights.value?.getContext('2d') ?? null
  if (c === null) return
  c.setTransform(0.5, 0, 0, 0.5, 0, 0)
  c.clearRect(0, 0, ROOM.w, ROOM.h)
  drawLights(c, t)
})
onMounted(() => {
  const c = sizedContext(room.value, ROOM.w, ROOM.h)
  if (c !== null) paintRoom(c)
})
</script>

<template>
  <div
    class="room"
    aria-hidden="true"
  >
    <canvas ref="room" />
    <canvas
      ref="lights"
      width="800"
      height="450"
    />
  </div>
</template>

<style scoped>
/* 72px: the app's top and bottom bars */
.room { position: sticky; top: 0; height: calc(100vh - 72px); margin-bottom: calc(72px - 100vh); overflow: hidden; background: #1a0838; }
.room canvas { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.room::after { content: ""; position: absolute; inset: 0; background: linear-gradient(#0a031899, #0a031855 40%, #0a0318aa); }
</style>
