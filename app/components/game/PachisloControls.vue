<script setup lang="ts">
import { computed, ref } from 'vue'
import GameOperatorKey from '~/components/game/OperatorKey.vue'
import { useSlotsStore } from '~/stores/slots'
import { usePachisloKeys, usePachisloPress } from '~/composables/usePachisloPress'
import type { PachisloMachineDef } from '~/engine'

const store = useSlotsStore()
const { armed, pressed, arm, press, pressForMe, canArm } = usePachisloPress()
const def = computed(() => store.currentDef as PachisloMachineDef | null)

usePachisloKeys()

const inBonus = computed(() => {
  const ps = store.currentState?.pachislo ?? null
  return ps !== null && ps.bonus !== null
})
const idle = computed(() => {
  const ps = store.currentState?.pachislo ?? null
  return !store.spinning && !armed.value && ps !== null && ps.bonus === null
})

const keyOpen = ref(false)
</script>

<template>
  <div
    v-if="def"
    class="flex items-center gap-2"
  >
    <UButton
      data-test="arm"
      color="primary"
      size="lg"
      icon="i-lucide-coins"
      :disabled="!canArm"
      @click="arm"
    >
      {{ inBonus ? 'Play bonus game' : 'Insert 3 & spin' }}
    </UButton>
    <UButton
      v-for="reel in 3"
      :key="reel"
      :data-test="`stop-${reel}`"
      color="neutral"
      :variant="armed && pressed[reel - 1] === null ? 'solid' : 'outline'"
      size="lg"
      :disabled="!armed || pressed[reel - 1] !== null"
      :class="armed && pressed[reel - 1] === null ? 'ring-1 ring-amber-400/60' : ''"
      :aria-label="`Stop reel ${reel} (key ${reel})`"
      @click="press((reel - 1) as 0 | 1 | 2)"
    >
      {{ reel }}
    </UButton>
    <UButton
      data-test="press-for-me"
      color="neutral"
      variant="ghost"
      size="xs"
      :disabled="!armed"
      @click="pressForMe"
    >
      Press for me
    </UButton>
    <UButton
      data-test="operator-key"
      color="neutral"
      variant="ghost"
      size="xs"
      icon="i-lucide-key-round"
      :disabled="!idle"
      aria-label="Operator key — odds level"
      @click="keyOpen = true"
    />
    <GameOperatorKey v-model:open="keyOpen" />
  </div>
</template>
