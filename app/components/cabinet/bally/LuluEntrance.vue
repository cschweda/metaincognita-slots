<!-- app/components/cabinet/bally/LuluEntrance.vue -->
<!-- Where the giant stood: the casino's front door. Fremont Street in 1972 (real
     photographs, see public/photos/CREDITS.md), a canopy of bulbs, carpet, and
     passers-by, so you can see how big she is. Decoration only. -->
<script setup lang="ts">
import { range } from '~/components/cabinet/svg'

defineProps<{ spinning: boolean }>()
const BULBS = 84
/** a quarter of her height, so she towers; the far ones only show on wide screens */
const PEOPLE = [
  { x: -800, kind: 'hat' }, { x: -742, kind: 'beehive' }, { x: -672, kind: 'suit' },
  { x: 734, kind: 'beehive' }, { x: 792, kind: 'suit' },
  { x: -960, kind: 'suit' }, { x: -905, kind: 'beehive' }, { x: 930, kind: 'hat' }, { x: 985, kind: 'beehive' }
] as const
</script>

<template>
  <div
    class="le"
    :class="{ 'is-spinning': spinning }"
    aria-hidden="true"
  >
    <img
      v-for="p in ['nugget', 'strip']"
      :key="p"
      :src="`/photos/vegas-${p}.webp`"
      alt=""
      decoding="async"
      class="le-street"
      :class="`is-${p}`"
    >
    <div class="le-haze" />
    <div class="le-carpet" />
    <template
      v-for="s in [-1, 1]"
      :key="s"
    >
      <div
        class="le-curtain"
        :style="{ left: `calc(50% + ${s * 560 - 105}px)` }"
      />
      <div
        class="le-sign"
        :style="{ left: `calc(50% + ${s * 1010 - 190}px)`, rotate: `${s * 2}deg` }"
      >
        {{ s < 0 ? 'Come on in!' : 'Win a million!' }}
      </div>
    </template>
    <svg
      v-for="(p, i) in PEOPLE"
      :key="i"
      class="le-person"
      viewBox="0 0 100 300"
      :style="{ left: `calc(50% + ${p.x - 37}px)`, animationDelay: `-${i * 1.3}s`, scale: i % 2 === 0 ? '1 1' : '-1 1' }"
    >
      <template v-if="p.kind === 'beehive'">
        <path
          d="M28 52C24 10 40 0 52 0s26 12 22 50q-22 14-46 2z"
          fill="#6e3a1e"
        />
        <ellipse
          cx="51"
          cy="48"
          rx="15"
          ry="19"
          fill="#c98f6a"
        />
        <path
          d="M34 74q17-10 34 0l10 62 8 62H16l8-62z"
          fill="#b8622e"
        />
        <path
          d="M24 138h56M20 166h62"
          stroke="#e8c04a"
          stroke-width="7"
        />
        <path
          d="M36 198l-2 92h10l5-92zM56 198l4 92h10l-2-92z"
          fill="#c98f6a"
        />
        <path
          d="M30 286h16v10H28zM58 286h14l4 10H58z"
          fill="#efe2bd"
        />
      </template>
      <template v-else>
        <path
          v-if="p.kind === 'hat'"
          d="M14 32q36 16 74 0-10-8-18-8L66 4Q50-2 36 4l-4 20q-10 0-18 8z"
          fill="#8a6a3e"
        />
        <path
          v-else
          d="M34 40C30 10 72 10 68 40q-18-10-34 0z"
          fill="#2a1a12"
        />
        <ellipse
          cx="51"
          cy="46"
          rx="15"
          ry="18"
          fill="#b87f58"
        />
        <path
          d="M22 78q29-16 58 0l8 84-14 4-4 14H32l-4-14-14-4z"
          :fill="p.kind === 'hat' ? '#4a6a6c' : '#6e2a24'"
        />
        <path
          d="M42 68l9 26 9-26z"
          fill="#efe2bd"
        />
        <path
          d="M32 178h38l12 112H58l-7-80-8 80H18z"
          :fill="p.kind === 'hat' ? '#3a4a66' : '#4a2018'"
        />
        <path
          d="M12 288h32v10H8zM58 288h28l6 10H58z"
          fill="#1a100a"
        />
      </template>
    </svg>
    <div class="le-rope" />
    <div class="le-canopy">
      <i
        v-for="i in range(BULBS)"
        :key="i"
        :style="{ left: `${(i + 0.5) / BULBS * 100}%`, animationDelay: `-${(i % 3) * 0.6}s` }"
      />
    </div>
  </div>
</template>

<style scoped>
.le { position: absolute; inset: -60px -900px -400px; overflow: hidden; background: #0f2f38; }
.le-street { position: absolute; top: 0; width: 1240px; height: 920px; max-width: none; object-fit: cover; filter: sepia(.3) saturate(1.05) brightness(.95); transition: filter .5s; }
.le-street.is-nugget { right: calc(50% + 340px); }
.le-street.is-strip { left: calc(50% + 340px); }
.is-spinning .le-street { filter: sepia(.1) saturate(1.45) brightness(1.35); }
.le-haze { position: absolute; inset: 0; background: linear-gradient(90deg, #0000 calc(50% - 1000px), #2a0f0acc calc(50% - 560px) calc(50% + 560px), #0000 calc(50% + 1000px)), linear-gradient(#0000 40%, #1a0a08cc 910px); }
.le-carpet { position: absolute; left: 0; right: 0; top: 880px; bottom: 0; background: radial-gradient(circle at 50% 50%, #e0a04a 0 9px, #0000 10px) 0 0 / 90px 60px, radial-gradient(circle at 50% 50%, #2f8a8c 0 20px, #0000 21px) 45px 30px / 90px 60px, radial-gradient(circle at 50% 50%, #c0603a 0 30px, #0000 31px) 0 0 / 90px 60px, #5e1a20; box-shadow: inset 0 40px 50px #000b, inset 0 6px 0 #c89a48; }
.le-curtain { position: absolute; top: 40px; width: 210px; height: 860px; border-radius: 0 0 40px 40px; background: repeating-linear-gradient(90deg, #4a0c12 0, #a83434 14px, #6e1a1e 26px, #4a0c12 34px); box-shadow: 0 0 40px #000a; }
.le-sign { position: absolute; top: 190px; width: 380px; padding: 16px 10px 20px; border: 8px solid #e0c48a; border-radius: 26px; background: radial-gradient(circle at 50% 0, #e08a58, #8a2a28 75%); text-align: center; font: 900 46px/1.05 "Cooper Black", "Bookman Old Style", Rockwell, Georgia, serif; color: #fbe8c0; text-shadow: 0 3px 0 #4a120e; box-shadow: 0 0 50px #ffb45a88, 0 14px 30px #000a; }
.le-person { position: absolute; top: 752px; width: 74px; height: 222px; filter: drop-shadow(0 16px 8px #0009) saturate(.85); transform-origin: 50% 100%; }
.le-rope { position: absolute; left: 0; right: 0; top: 890px; height: 100px; background: radial-gradient(ellipse 114px 44px at 50% 14px, #0000 84%, #a83434 86% 99%, #0000 100%) 0 12px / 240px 70px repeat-x, linear-gradient(90deg, #0000 114px, #7a5220 114px, #f4dfa0 119px, #8a6024 126px, #0000 126px) 120px 0 / 240px 130px repeat-x; opacity: .9; }
.le-canopy { position: absolute; left: 0; right: 0; top: 0; height: 100px; background: linear-gradient(#2a0f0a, #7a2a22 70%, #c89a48 71% 76%, #4a120e 77%); box-shadow: 0 14px 40px #000c; }
.le-canopy i { position: absolute; bottom: -9px; width: 19px; height: 22px; margin-left: -9px; border-radius: 45% 45% 50% 50%; background: radial-gradient(circle at 45% 40%, #fffbe0, #ffc84a 50%, #c8701a); box-shadow: 0 0 20px 6px #ffb03a99; }
@media (prefers-reduced-motion: no-preference) {
  .le-canopy i { animation: le-chase 1.8s steps(1) infinite; }
  .is-spinning .le-canopy i { animation-duration: .9s; }
  .is-spinning .le-person { animation: le-lean 1.1s ease-in-out infinite alternate; }
}
@keyframes le-chase { 0%, 66% { filter: none; } 67%, 100% { filter: brightness(.45); } }
@keyframes le-lean { to { transform: translateY(-9px) rotate(2deg); } }
</style>
