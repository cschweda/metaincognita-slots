<!-- app/components/AppClearAll.vue -->
<!-- Back to the very beginning: every postcard, stamp and trophy, and the money too.
     Months of play can hang on this, so a click isn't enough: you type what you mean. -->
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { clearTicket } from '~/composables/useVisit'
import { useSlotsStore } from '~/stores/slots'
import { useTrophyStore } from '~/stores/trophies'
import { nextFeatured } from '~/utils/featured'
import { saveKeepsakes } from '~/utils/trophyFile'

const PHRASE = 'clear all postcards'
const store = useSlotsStore()
const trophies = useTrophyStore()
const open = ref(false)
const typed = ref('')
const saved = ref('')
watch(open, () => {
  typed.value = ''
  saved.value = ''
})
const sure = computed(() => typed.value.trim().replace(/\s+/g, ' ').toLowerCase() === PHRASE)
const count = (n: number, one: string, many = `${one}s`): string => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`
const losses = computed(() => [
  count(trophies.postcards.length, 'postcard'),
  count(trophies.stamps.length, 'passport stamp'),
  count(trophies.earned.length, 'trophy', 'trophies'),
  count(Object.values(trophies.answers).filter(a => a !== null).length, 'payback guess', 'payback guesses'),
  'Your bankroll, and every record of play on every machine',
  ...(store.night === null ? [] : ['The night out you\'re on now'])
])
function clear(): void {
  if (!sure.value) return
  open.value = false
  store.resetSession()
  trophies.clearAll()
  clearTicket()
  nextFeatured()
}
</script>

<template>
  <span>
    <button
      type="button"
      class="opener"
      aria-haspopup="dialog"
      data-test="clear-all"
      @click="open = true"
    >
      Clear all postcards and reset everything
    </button>
    <UModal
      v-model:open="open"
      title="Clear all postcards?"
      description="This resets everything: the whole casino goes back to how it was on your first visit. It can't be undone."
      :ui="{ content: 'max-w-md' }"
    >
      <template #body>
        <form
          class="space-y-4 text-sm text-neutral-200"
          data-test="clear-all-body"
          @submit.prevent="clear"
        >
          <div>
            <p class="font-bold text-white">
              You will lose:
            </p>
            <ul class="mt-1 list-disc pl-5 space-y-0.5">
              <li
                v-for="l in losses"
                :key="l"
              >
                {{ l }}
              </li>
            </ul>
          </div>
          <UButton
            block
            color="primary"
            icon="i-lucide-download"
            data-test="clear-all-save"
            @click="saved = saveKeepsakes(trophies)"
          >
            Save a copy of your postcards and trophies first
          </UButton>
          <p
            role="status"
            class="text-emerald-400 break-words"
          >
            <template v-if="saved">
              Sent to your downloads: {{ saved }}
            </template>
          </p>
          <label class="block">
            To go ahead, type <strong class="text-white whitespace-nowrap">{{ PHRASE }}</strong>
            <input
              v-model="typed"
              type="text"
              autocomplete="off"
              autocapitalize="off"
              spellcheck="false"
              class="mt-2 block w-full rounded-lg border border-neutral-500 bg-neutral-950 px-3 py-2.5 text-base text-white"
              data-test="clear-all-phrase"
            >
          </label>
          <div class="flex flex-wrap justify-end gap-2 border-t border-neutral-800 pt-4">
            <UButton
              color="neutral"
              variant="outline"
              data-test="clear-all-cancel"
              @click="open = false"
            >
              Keep everything
            </UButton>
            <UButton
              type="submit"
              color="error"
              data-test="clear-all-confirm"
              :disabled="!sure"
            >
              Clear it all
            </UButton>
          </div>
        </form>
      </template>
    </UModal>
  </span>
</template>

<style scoped>
.opener { min-height: 44px; color: #cfe0e3; font-size: 14px; text-align: left; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.opener:hover { color: #fff; }
.opener:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
</style>
