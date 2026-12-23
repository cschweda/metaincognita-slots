<!-- app/components/game/SoundSwitches.vue -->
<!-- The two big sound switches on every machine: the machine itself, and the
     casino around it. Both start on. The choice is remembered. -->
<script setup lang="ts">
import { computed } from 'vue'
import { isFloorMuted, isMuted, setFloorMuted, setMuted, unlockAudio } from '~/utils/audio'

const switches = computed(() => [
  { id: 'machine', label: 'Machine sound', on: !isMuted(), icons: ['i-lucide-volume-2', 'i-lucide-volume-x'] },
  { id: 'floor', label: 'Casino crowd', on: !isFloorMuted(), icons: ['i-lucide-users', 'i-lucide-user-x'] }
] as const)
function toggle(id: 'machine' | 'floor'): void {
  unlockAudio()
  if (id === 'machine') setMuted(!isMuted())
  else setFloorMuted(!isFloorMuted())
}
</script>

<template>
  <div
    class="ss"
    role="group"
    aria-label="Sound"
  >
    <button
      v-for="s in switches"
      :key="s.id"
      type="button"
      role="switch"
      :aria-checked="s.on"
      :class="{ 'is-on': s.on }"
      :data-test="`sound-${s.id}`"
      @click="toggle(s.id)"
    >
      <UIcon
        :name="s.on ? s.icons[0] : s.icons[1]"
        class="ss-icon"
      />
      <span>{{ s.label }} <b>{{ s.on ? 'ON' : 'OFF' }}</b></span>
    </button>
  </div>
</template>

<style scoped>
.ss { display: flex; flex-wrap: wrap; gap: 8px; }
.ss button { display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 6px 18px 6px 14px; border: 3px solid #6b6480; border-radius: 99px; background: #17122a; color: #d6d0e6; font: 700 14px/1.15 system-ui, sans-serif; text-align: left; }
.ss b { display: block; font: 400 17px/1.1 Bungee, sans-serif; }
.ss .is-on { border-color: #ffe27a; background: linear-gradient(#a5123c, #6d0428); color: #fff; box-shadow: 0 0 18px #ff2d5f88, inset 0 2px 0 #fff5; }
.ss .is-on b { color: #ffe45c; }
.ss button:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
.ss-icon { width: 26px; height: 26px; flex: none; }
</style>
