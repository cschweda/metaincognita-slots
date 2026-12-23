<!-- app/components/game/CascadeTrace.vue -->
<!-- Temple of Gold's last spin, drop by drop: every multiplier and every cent. -->
<script setup lang="ts">
import { computed } from 'vue'
import { artUri } from '~/components/cabinet/svg'
import { TEMPLE_DEFS, TEMPLE_SYMBOLS } from '~/components/cabinet/temple-of-gold/art'
import { lastTrace } from '~/composables/useCascade'
import { useSlotsStore } from '~/stores/slots'
import { formatCentsExact } from '~/utils/format'

const store = useSlotsStore()
const def = computed(() => store.currentDef?.family === 'cascade' ? store.currentDef : null)
</script>

<template>
  <section
    v-if="def"
    class="space-y-2 text-sm"
    data-test="trace"
  >
    <h3 class="font-semibold text-amber-300">
      The last spin, drop by drop
    </h3>
    <template v-if="lastTrace && (lastTrace.rows.length || lastTrace.grandCents > 0)">
      <p
        v-for="(r, i) in lastTrace.rows"
        :key="i"
        class="flex items-center gap-3"
      >
        <span>Drop {{ r.chain }} <b>×{{ r.mult }}</b></span>
        <img
          :src="artUri(TEMPLE_DEFS, TEMPLE_SYMBOLS[r.sym] ?? '')"
          alt=""
          class="h-7 w-7"
        >
        <span class="flex-1">{{ r.count }} × {{ def.symbols[r.sym]?.label ?? r.sym }}</span>
        <b>{{ formatCentsExact(r.payCents) }}</b>
      </p>
      <p
        v-if="lastTrace.grandCents > 0"
        class="flex items-center gap-3"
      >
        <span>Grand</span>
        <span class="flex-1">{{ def.grandTrigger }} or more Golden Idols on the first drop</span>
        <b>{{ formatCentsExact(lastTrace.grandCents) }}</b>
      </p>
    </template>
    <p v-else>
      {{ lastTrace ? 'Nothing paid on that spin.' : 'Spin to see every drop, multiplier and cent.' }}
    </p>
  </section>
</template>
