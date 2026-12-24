<!-- app/components/game/CabinetToolbar.vue -->
<!-- The X-ray, PAR-sheet, Stats and Story buttons, and their overlays, that every cabinet page shows.
     One component so the four family shells can't drift apart. -->
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useSlotsStore } from '~/stores/slots'
import { useAutoSpin } from '~/composables/useAutoSpin'
import { useTheater } from '~/composables/useTheater'
import { useTour } from '~/composables/useTour'
import { useTrophyStore } from '~/stores/trophies'

const store = useSlotsStore()
const parOpen = ref(false)
const { xrayOpen } = useTour()
xrayOpen.value = false
const statsOpen = ref(false)
const storyOpen = ref(false)
const theater = useTheater()
const { canAuto, show: showAuto } = useAutoSpin()
const trophies = useTrophyStore()
for (const [open, id] of [[xrayOpen, 'xray'], [parOpen, 'par'], [storyOpen, 'story']] as const) {
  watch(open, (now) => {
    if (!now) return
    trophies.earn(id)
    if (id !== 'story') trophies.sawAnswer(store.currentMachineId) // both show the payback
  })
}

// The lock-reel and blackjack-reel pages (both PARKED families) render their
// own dedicated shell, NOT <GameTheaterStage> — so theater mode there hides
// the nav with no in-stage ghost bar to exit and no scaling. Keep the button
// off those two branches; see app/pages/game.vue for the family branches.
// Stats stays off them too: they book one round as two records, bet then pay.
const onFloor = computed(() => {
  const family = store.currentDef?.family
  return family !== 'lock-reel' && family !== 'blackjack-reel'
})
</script>

<template>
  <div class="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
    <UButton
      color="neutral"
      variant="outline"
      size="xs"
      class="tour-xray"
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
      v-if="onFloor"
      color="neutral"
      variant="outline"
      size="xs"
      icon="i-lucide-chart-column"
      aria-haspopup="dialog"
      data-test="open-stats"
      @click="statsOpen = true"
    >
      Stats
    </UButton>
    <UButton
      color="neutral"
      variant="outline"
      size="xs"
      icon="i-lucide-landmark"
      aria-haspopup="dialog"
      data-test="open-story"
      @click="storyOpen = true"
    >
      Story
    </UButton>
    <UButton
      v-if="canAuto"
      color="neutral"
      variant="outline"
      size="xs"
      icon="i-lucide-repeat"
      data-test="open-auto"
      @click="showAuto()"
    >
      Auto
    </UButton>
    <UButton
      v-if="onFloor"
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
    <GameStoryModal v-model:open="storyOpen" />
    <GameStatsModal
      v-if="onFloor"
      v-model:open="statsOpen"
    />
  </div>
</template>
