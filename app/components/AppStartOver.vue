<!-- app/components/AppStartOver.vue -->
<!-- Start a completely new session. It deletes the bankroll and every record, so
     it always asks first, and offers a copy of the old session to keep. -->
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { clearTicket } from '~/composables/useVisit'
import { useSlotsStore } from '~/stores/slots'
import { formatCents, formatSignedCents } from '~/utils/format'
import { nextFeatured } from '~/utils/featured'
import { saveSessionFile } from '~/utils/sessionFile'

withDefaults(defineProps<{ /** icon only on phones: for the crowded top bar */ compact?: boolean, /** when the money is gone: the thing to press */ big?: boolean }>(), { compact: false, big: false })

const store = useSlotsStore()
const open = ref(false)
const savedAs = ref<string | null>(null)
watch(open, () => {
  savedAs.value = null
})
const net = computed(() => store.stats.totalOutCents - store.stats.totalInCents)

function save(): void {
  savedAs.value = saveSessionFile(store)
}
async function startOver(): Promise<void> {
  if (store.spinning) return
  open.value = false
  // Leave the machine first: its page would otherwise be playing for a session that is gone.
  await navigateTo('/')
  store.resetSession()
  clearTicket()
  nextFeatured()
}
</script>

<template>
  <span
    v-if="store.phase === 'playing' && store.night === null"
    class="inline-flex"
  >
    <UButton
      :color="big ? 'primary' : 'neutral'"
      :variant="big ? 'solid' : 'ghost'"
      :size="big ? 'xl' : 'xs'"
      icon="i-lucide-rotate-ccw"
      aria-haspopup="dialog"
      aria-label="Start over"
      data-test="start-over"
      :disabled="store.spinning"
      @click="open = true"
    >
      <span :class="compact ? 'max-sm:hidden' : ''">Start over</span>
    </UButton>
    <UModal
      v-model:open="open"
      title="Start a new session?"
      description="This clears your bankroll and every record of play, on every machine. It can't be undone."
      :ui="{ content: 'max-w-md' }"
    >
      <template #body>
        <div
          class="space-y-4 text-sm text-neutral-200"
          data-test="start-over-body"
        >
          <dl class="grid grid-cols-3 gap-2 text-center">
            <div class="rounded-lg border border-neutral-800 bg-neutral-900 px-2 py-3">
              <dt class="text-xs text-neutral-300">
                Bankroll
              </dt>
              <dd class="font-mono font-bold">
                {{ formatCents(store.bankrollCents) }}
              </dd>
            </div>
            <div class="rounded-lg border border-neutral-800 bg-neutral-900 px-2 py-3">
              <dt class="text-xs text-neutral-300">
                Games
              </dt>
              <dd class="font-mono font-bold">
                {{ store.stats.spins.toLocaleString('en-US') }}
              </dd>
            </div>
            <div class="rounded-lg border border-neutral-800 bg-neutral-900 px-2 py-3">
              <dt class="text-xs text-neutral-300">
                Won or lost
              </dt>
              <dd
                class="font-mono font-bold"
                :class="net >= 0 ? 'text-emerald-400' : 'text-red-400'"
              >
                {{ net === 0 ? '$0' : formatSignedCents(net) }}
              </dd>
            </div>
          </dl>
          <p>Want to keep a record? Save a copy first. It opens in Excel, Numbers or Google Sheets.</p>
          <UButton
            block
            color="primary"
            icon="i-lucide-download"
            data-test="start-over-save"
            @click="save"
          >
            Save a copy of this session
          </UButton>
          <p
            role="status"
            class="text-emerald-400 break-words"
          >
            <template v-if="savedAs">
              Sent to your downloads: {{ savedAs }}
            </template>
          </p>
          <div class="flex flex-wrap justify-end gap-2 border-t border-neutral-800 pt-4">
            <UButton
              color="neutral"
              variant="outline"
              data-test="start-over-cancel"
              @click="open = false"
            >
              Keep playing
            </UButton>
            <UButton
              color="error"
              data-test="start-over-confirm"
              :disabled="store.spinning"
              @click="startOver"
            >
              {{ savedAs ? 'Delete and start over' : 'Delete without saving' }}
            </UButton>
          </div>
        </div>
      </template>
    </UModal>
  </span>
</template>
