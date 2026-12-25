<!-- app/components/floor/BuffetMenu.vue -->
<!-- The buffet's letter board, long closed, and short a few letters. -->
<script setup lang="ts">
/** what it said, and what is left of it */
const LINES = [
  ['Prime rib', 'PR ME RIB'], ['Shrimp cocktail', 'SHR MP COCKTA L'], ['Baked ham, pineapple', 'BAKED HAM, P NEAPPLE'],
  ['Gelatin, 3 colors', 'GELAT N, 3 COLORS'], ['Bottomless coffee', 'BOTTOML SS COFFEE']
] as const
</script>

<template>
  <div
    class="menu"
    role="img"
    :aria-label="`An old buffet sign with letters missing: Midnight buffet, all you can eat, $1.49. ${LINES.map(l => l[0]).join('. ')}. Closed.`"
    data-test="buffet"
  >
    <b>Midnight Buffet</b>
    <span>ALL YOU CAN EAT <em>$1.49</em></span>
    <ul>
      <li
        v-for="l in LINES"
        :key="l[0]"
      >
        {{ l[1] }}
      </li>
    </ul>
    <i>CLOSED</i>
  </div>
</template>

<style scoped>
.menu { position: relative; padding: 13px 14px 15px; border: 8px solid; border-color: #b9995c #6b5128 #5a421d #cdb27a; background: repeating-linear-gradient(#1b1a17 0 5px, #24221e 5px 6px); color: #efe6cb; text-align: center; font: 700 14px/1.55 "Arial Narrow", "Helvetica Neue", Arial, sans-serif; letter-spacing: 1.4px; box-shadow: 0 12px 22px #000b; rotate: 1.4deg; }
.menu b { display: block; font: 23px/1.15 var(--font-sign); letter-spacing: 0; color: #f0b04a; }
.menu em { font-style: normal; font-size: 21px; color: #ff8a5a; }
.menu ul { margin-top: 5px; padding-top: 5px; border-top: 1px solid #7a6a45; white-space: pre; }
.menu li:nth-child(4) { rotate: -1.6deg; }
.menu > i { position: absolute; left: 50%; bottom: 20px; padding: 2px 14px; border: 4px solid #d0432c; color: #ff6a50; background: #1b1a17d0; font: 700 25px/1.2 Georgia, serif; letter-spacing: 3px; translate: -50% 0; rotate: -13deg; }
@media (max-width: 760px) {
  .menu { padding: 8px 4px 9px; border-width: 5px; font-size: 11px; letter-spacing: .4px; }
  .menu b { font-size: 18px; }
  .menu em { font-size: 15px; }
  .menu > i { font-size: 17px; }
}
</style>
