<!-- app/components/floor/BackRoomDoor.vue -->
<!-- The way through to the vintage machines: warm light behind a bead curtain. -->
<script setup lang="ts">
import NeonSign from './NeonSign.vue'

const BEADS = 22
/** the strands part from the middle */
const swing = (i: number): string => `${(i <= BEADS / 2 ? 1 : -1) * (14 - Math.abs(i - (BEADS + 1) / 2))}deg`
</script>

<template>
  <NuxtLink
    to="/back-room"
    class="door"
    data-test="back-room-door"
  >
    <NeonSign words="THE BACK ROOM" />
    <span
      class="gap"
      aria-hidden="true"
    >
      <img
        src="/photos/vegas-casino.webp"
        alt=""
        loading="lazy"
      >
      <span class="beads"><i
        v-for="i in BEADS"
        :key="i"
        :style="{ '--r': swing(i) }"
      /></span>
    </span>
    <span class="enter"><span>Go in<span class="sr-only">to the back room</span></span></span>
  </NuxtLink>
</template>

<style scoped>
.door { display: block; position: relative; width: min(560px, 100%); margin: auto; padding: 22px 26px 0; border-radius: 18px 18px 0 0; background: repeating-linear-gradient(90deg, #4a2412 0 38px, #3a1a0c 38px 41px, #522a16 41px 74px, #36180b 74px 77px); box-shadow: 0 0 0 6px #1c0c06, 0 0 90px #ff8a2a88; }
.door:focus-visible { outline: 4px solid #fff; outline-offset: 8px; }
.gap { position: relative; display: block; height: 300px; margin-top: 12px; overflow: hidden; border: 10px solid #26110a; border-bottom: 0; background: radial-gradient(ellipse at 50% 70%, #ffb04a, #a8431a 45%, #2a0f06 85%); }
.gap img { position: absolute; top: 34px; left: 50%; width: 270px; margin-left: -135px; border: 7px solid #ecdcb0; border-bottom-width: 18px; rotate: -3deg; filter: sepia(.35) blur(1px) brightness(.85); }
.beads { position: absolute; inset: 0; display: flex; justify-content: space-between; }
.beads i { width: 9px; height: 100%; background: radial-gradient(circle, #f0a040 0 3px, #8a3a12 3.6px 4.4px, #0000 5px) 0 0/9px 12px; transform-origin: top; }
.enter { position: absolute; inset: auto 0 26px; text-align: center; }
.enter > span { display: inline-block; padding: 12px 34px; border-radius: 26px; background: #ffb24a; color: #2b130a; font: 700 19px/1.2 system-ui, sans-serif; }
@media (prefers-reduced-motion: no-preference) {
  .beads i { transition: transform .7s; }
  .door:hover .beads i, .door:focus-visible .beads i { transform: rotate(var(--r)); }
}
</style>
