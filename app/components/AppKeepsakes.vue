<!-- app/components/AppKeepsakes.vue -->
<!-- Save the postcards, passport and trophies to a file, or add the ones from a file.
     Loading only ever adds: nothing here is lost by it. -->
<script setup lang="ts">
import { ref } from 'vue'
import { useTrophyStore } from '~/stores/trophies'
import { BIGGEST_FILE, saveKeepsakes } from '~/utils/trophyFile'

const trophies = useTrophyStore()
const picker = ref<HTMLInputElement | null>(null)
const said = ref('')
const bad = ref(false)
function say(text: string, wrong = false): void {
  said.value = text
  bad.value = wrong
}
function save(): void {
  say(`Sent to your downloads: ${saveKeepsakes(trophies)}`)
}
async function load(e: Event): Promise<void> {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (file === undefined) return
  if (file.size > BIGGEST_FILE) {
    input.value = ''
    return say('That file is too big to be a copy saved from this page, so nothing changed.', true)
  }
  const found = trophies.addFrom(await file.text())
  input.value = '' // so the same file can be picked again
  if (found === null) say('That isn\'t a copy saved from this page, so nothing changed.', true)
  else if (found.postcards + found.stamps + found.trophies === 0) say('Everything in that copy is here already.')
  else say(`Added ${found.postcards} ${found.postcards === 1 ? 'postcard' : 'postcards'}, ${found.stamps} ${found.stamps === 1 ? 'stamp' : 'stamps'} and ${found.trophies} ${found.trophies === 1 ? 'trophy' : 'trophies'}.`)
}
</script>

<template>
  <div class="keep">
    <button
      type="button"
      data-test="keep-save"
      @click="save"
    >
      Save a copy
    </button>
    <button
      type="button"
      data-test="keep-load"
      @click="picker?.click()"
    >
      Load a copy
    </button>
    <input
      ref="picker"
      type="file"
      accept=".json,application/json"
      class="hidden"
      aria-label="A copy saved from this page"
      data-test="keep-file"
      @change="load"
    >
    <p
      role="status"
      :class="{ bad }"
      data-test="keep-said"
    >
      {{ said }}
    </p>
  </div>
</template>

<style scoped>
.keep { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
button { min-height: 44px; padding: 6px 20px; border: 2px solid #7fb4bd; border-radius: 24px; font-weight: 600; cursor: pointer; }
button:hover { background: #0f5563; }
button:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
p { font-size: 15px; color: #a5f0b8; overflow-wrap: anywhere; }
.bad { color: #ffc2b8; }
</style>
