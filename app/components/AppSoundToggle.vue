<!-- app/components/AppSoundToggle.vue -->
<!-- A small sound switch for the top bar: the machines, or with `crowd` the
     casino around them. Shares its state with the big switches on each machine.
     `tight` leaves only the picture on a phone; without it, only on the narrowest ones. aria-pressed=true means SOUND ON. -->
<script setup lang="ts">
import { computed } from 'vue'
import { isFloorMuted, isMuted, setFloorMuted, setMuted, unlockAudio } from '~/utils/audio'

const props = defineProps<{ crowd?: boolean, tight?: boolean }>()
const on = computed(() => props.crowd ? !isFloorMuted() : !isMuted())
const name = computed(() => props.crowd ? 'Crowd' : 'Sound')
function toggle(): void {
  unlockAudio() // the toggle click doubles as the context-waking gesture
  if (props.crowd) setFloorMuted(on.value)
  else setMuted(on.value)
}
</script>

<template>
  <button
    type="button"
    :aria-pressed="on"
    class="flex items-center gap-1 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 rounded"
    :class="on ? 'text-amber-400 hover:text-amber-300' : 'text-neutral-400 hover:text-neutral-300'"
    @click="toggle"
  >
    <UIcon
      :name="crowd ? (on ? 'i-lucide-users' : 'i-lucide-user-x') : (on ? 'i-lucide-volume-2' : 'i-lucide-volume-x')"
      class="w-3.5 h-3.5"
    />
    <span :class="tight ? 'max-sm:sr-only' : 'max-[399px]:sr-only'">{{ name }} {{ on ? 'on' : 'off' }}</span>
  </button>
</template>
