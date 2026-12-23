<!-- app/components/game/CabinetToolbar.vue -->
<!-- The X-ray and PAR-sheet buttons, and their overlays, that every cabinet page shows.
     One component so the four family shells can't drift apart. -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useSlotsStore } from '~/stores/slots'
import { useTheater } from '~/composables/useTheater'

const store = useSlotsStore()
const parOpen = ref(false)
const xrayOpen = ref(false)
const theater = useTheater()

// The lock-reel and blackjack-reel pages (both PARKED families) render their
// own dedicated shell, NOT <GameTheaterStage> — so theater mode there hides
// the nav with no in-stage ghost bar to exit and no scaling. Keep the button
// off those two branches; see app/pages/game.vue for the family branches.
const canTheater = computed(() => {
  const family = store.currentDef?.family
  return family !== 'lock-reel' && family !== 'blackjack-reel'
})
</script>

<template>
  <div class="flex flex-wrap items-center justify-end gap-2">
    <UButton
      color="neutral"
      variant="outline"
      size="xs"
      icon="i-lucide-scan-line"
      aria-haspopup="dialog"
      data-test="open-xray"
      @click="xrayOpen = true"
    >
      X-ray
    </UButton>
    <UButton
      color="neutral"
      variant="outline"
      size="xs"
      icon="i-lucide-file-spreadsheet"
      @click="parOpen = true"
    >
      PAR sheet
    </UButton>
    <UButton
      v-if="canTheater"
      color="neutral"
      variant="outline"
      size="xs"
      icon="i-lucide-expand"
      :aria-pressed="theater.active.value"
      data-test="enter-theater"
      @click="theater.toggle()"
    >
      Theater
    </UButton>
    <GameXrayModal v-model:open="xrayOpen" />
    <GameParSheetModal v-model:open="parOpen" />
  </div>
</template>
