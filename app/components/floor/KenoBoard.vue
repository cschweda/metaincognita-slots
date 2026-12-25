<!-- app/components/floor/KenoBoard.vue -->
<!-- A keno board that died years ago: a few numbers stuck on, one still trying. -->
<script setup lang="ts">
const STUCK = [7, 11, 24, 38, 53, 62, 79]
const FLICKER = 46
const DEAD = [18, 35, 70] // the glass has fallen out
</script>

<template>
  <div
    class="keno"
    role="img"
    aria-label="An old keno board, a numbers game with 80 lights. It's broken: seven numbers are stuck on, one flickers, and a taped note says Out of order, sorry."
    data-test="keno"
  >
    <b>KEN<i>O</i></b>
    <span class="grid"><i
      v-for="n in 80"
      :key="n"
      :class="{ on: STUCK.includes(n), dying: n === FLICKER, dead: DEAD.includes(n) }"
    >{{ DEAD.includes(n) ? '' : n }}</i></span>
    <span class="note">Out of order.<br>Sorry! <small>Mgmt.</small></span>
  </div>
</template>

<style scoped>
.keno { position: relative; padding: 9px 11px 12px; border: 7px solid; border-color: #8d8471 #4c463b #3a352c #a89f8a; border-radius: 5px; background: #17110c; box-shadow: 0 12px 22px #000b; rotate: -1.2deg; }
.keno b { display: block; margin-bottom: 6px; text-align: center; font: 24px/1 Bungee, sans-serif; letter-spacing: 6px; color: #ffb04a; text-shadow: 0 0 12px #ff7a1a; }
.keno b i { color: #4c3521; text-shadow: none; }
.grid { display: grid; grid-template-columns: repeat(10, 1fr); gap: 2px; }
.grid i { aspect-ratio: 1.15; display: grid; place-items: center; border-radius: 2px; background: #2b2119; font: 700 10px/1 Georgia, serif; color: #7a6650; }
.grid .on { background: #e8902a; color: #2a0d04; box-shadow: 0 0 9px #ff9a3a; }
.grid .dead { background: #050302; }
.note { position: absolute; right: 9%; bottom: 13%; padding: 11px 15px 9px; background: linear-gradient(160deg, #f3e6c4, #d9c48f); color: #3a1a10; font: italic 700 17px/1.15 Georgia, serif; rotate: 5deg; box-shadow: 0 5px 9px #000a; }
.note::before { content: ""; position: absolute; left: 50%; top: -9px; width: 54px; height: 17px; margin-left: -27px; background: #e6d28acc; rotate: -4deg; }
.note small { display: block; text-align: right; font-size: 12px; }
@media (max-width: 760px) {
  .keno { padding: 5px 6px 7px; border-width: 5px; }
  .keno b { font-size: 17px; }
  .grid i { font-size: 8px; }
  .note { padding: 7px 10px 5px; font-size: 13px; }
}
@media (prefers-reduced-motion: no-preference) {
  .dying { animation: dying 5.3s steps(1) infinite; }
}
@keyframes dying { 0%, 58%, 63%, 66%, 100% { background: #2b2119; } 56%, 61%, 65% { background: #e8902a; } }
</style>
