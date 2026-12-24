<!-- app/components/game/StoryModal.vue -->
<!-- Where this machine came from, and where it sits in the history of slots. -->
<script setup lang="ts">
import { computed } from 'vue'
import { useSlotsStore } from '~/stores/slots'
import { MACHINE_STORIES, SLOT_TIMELINE } from '~/utils/machineStory'

defineProps<{ open: boolean }>()
const emit = defineEmits<{ 'update:open': [value: boolean] }>()
const store = useSlotsStore()
const def = computed(() => store.currentDef)
const story = computed(() => def.value === null ? null : MACHINE_STORIES[def.value.id] ?? null)
</script>

<template>
  <UModal
    :open="open"
    :title="`The story of ${def?.name ?? ''}`"
    description="The real machines behind this one, and how slots got here."
    :ui="{ content: 'max-w-2xl' }"
    @update:open="emit('update:open', $event)"
  >
    <template #body>
      <div
        v-if="def"
        class="space-y-5 text-sm leading-relaxed text-neutral-200"
        tabindex="0"
        role="region"
        aria-label="The story of this machine"
        data-test="story"
      >
        <template v-if="story">
          <section>
            <h3 class="font-bold text-amber-400">
              Where it comes from
            </h3>
            <p>{{ story.roots }}</p>
          </section>
          <section>
            <h3 class="font-bold text-amber-400">
              What it changed
            </h3>
            <p>{{ story.changed }}</p>
          </section>
        </template>
        <section>
          <h3 class="font-bold text-amber-400">
            About this version
          </h3>
          <p>{{ def.history }}</p>
        </section>
        <section class="border-t border-neutral-800 pt-4">
          <h3 class="mb-3 font-bold text-amber-400">
            Slots, from the beginning
          </h3>
          <ol class="space-y-3">
            <li
              v-for="e in SLOT_TIMELINE"
              :key="e.id"
              class="rounded-lg border-l-4 px-3 py-2"
              :class="e.id === story?.era ? 'border-amber-400 bg-amber-400/10' : 'border-neutral-700'"
              :data-test="e.id === story?.era ? 'story-era' : undefined"
            >
              <p class="font-bold text-neutral-100">
                <span class="text-amber-300">{{ e.when }}</span> · {{ e.title }}
                <span
                  v-if="e.id === story?.era"
                  class="ml-1 whitespace-nowrap rounded bg-amber-400 px-1.5 py-0.5 text-xs text-neutral-950"
                >This machine's roots</span>
              </p>
              <p>{{ e.text }}</p>
            </li>
          </ol>
        </section>
      </div>
    </template>
  </UModal>
</template>
