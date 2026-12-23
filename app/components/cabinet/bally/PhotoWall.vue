<!-- app/components/cabinet/bally/PhotoWall.vue -->
<!-- The lounge behind the machine: real photographs of Las Vegas in 1972, pinned
     edge to edge, a string of bulbs, and a spotlight or two. Decoration only;
     sources in public/photos/CREDITS.md. -->
<script setup lang="ts">
import type { BallyTheme } from './theme'

defineProps<{ theme: BallyTheme, spinning: boolean }>()
const BULBS = 60
const sag = (i: number): number => 26 * Math.sin(Math.PI * ((i % 10) / 10))
</script>

<template>
  <div
    class="pw"
    :class="{ 'is-spinning': spinning }"
    aria-hidden="true"
  >
    <div
      class="pw-wall"
      :style="{ backgroundImage: theme.wall, backgroundSize: theme.wallSize }"
    />
    <div
      v-for="(p, i) in theme.prints"
      :key="i"
      class="pw-print"
      :style="{ left: `calc(50% + ${p.x - p.w / 2}px)`, top: `${p.y - p.h / 2}px`, width: `${p.w}px`, height: `${p.h}px`, transform: `rotate(${p.tilt}deg)` }"
    >
      <img
        :src="`/photos/vegas-${p.src}.webp`"
        alt=""
        decoding="async"
        :style="{ objectPosition: p.crop, animationDelay: `-${(i * 1.7) % 7}s` }"
      >
      <span>Las Vegas, 1972</span>
    </div>
    <div class="pw-shade" />
    <div class="pw-string">
      <i
        v-for="i in BULBS"
        :key="i"
        :style="{ left: `${(i - 0.5) / BULBS * 100}%`, top: `${sag(i)}px`, animationDelay: `-${(i % 3) * 0.6}s` }"
      />
    </div>
  </div>
</template>

<style scoped>
.pw { position: absolute; inset: -60px -900px -400px; }
.pw-wall { position: absolute; inset: 0; }
.pw-print { position: absolute; margin-top: 60px; padding: 11px 11px 30px; background: linear-gradient(130deg, #f3e6c4, #dfcb9b 60%, #c9b078); box-shadow: 0 10px 26px #000b, 0 0 0 1px #0006; }
.pw-print::before { content: ""; position: absolute; z-index: 1; left: 50%; top: -9px; width: 17px; height: 17px; margin-left: -8px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #ff9a86, #a82a1c 60%, #5a120a); box-shadow: 2px 5px 5px #0008; }
.pw-print img { display: block; width: 100%; height: 100%; max-width: none; object-fit: cover; filter: sepia(.28) saturate(1.05) contrast(.96) brightness(1.08); transition: filter .5s; }
.pw-print span { position: absolute; right: 16px; bottom: 6px; font: italic 14px/1.2 Georgia, serif; color: #5a4424; }
.is-spinning .pw-print img { filter: sepia(.1) saturate(1.4) contrast(1.05) brightness(1.4); }
.pw-shade { position: absolute; inset: 0; background: radial-gradient(ellipse 900px 620px at 50% 440px, #0000 40%, #12060299 100%), linear-gradient(#0000 820px, #120602 1000px); }
.pw-string { position: absolute; left: 0; right: 0; top: 62px; height: 40px; }
.pw-string i { position: absolute; width: 17px; height: 21px; margin-left: -8px; border-radius: 45% 45% 50% 50%; background: radial-gradient(circle at 45% 40%, #fffbe0, #ffc84a 50%, #c8701a); box-shadow: 0 0 18px 5px #ffb03a99, 0 -8px 0 -5px #1d120a; }
@media (prefers-reduced-motion: no-preference) {
  .pw-string i { animation: pw-chase 1.8s steps(1) infinite; }
}
@keyframes pw-chase { 0%, 66% { opacity: 1; filter: none; } 67%, 100% { opacity: 1; filter: brightness(.5); } }
</style>
