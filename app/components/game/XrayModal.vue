<!-- app/components/game/XrayModal.vue -->
<!-- The X-ray, over the machine: what happened inside it on the last spin. -->
<script setup lang="ts">
import { computed } from 'vue'
import { useSlotsStore } from '~/stores/slots'

defineProps<{ open: boolean }>()
const emit = defineEmits<{ 'update:open': [value: boolean] }>()
const store = useSlotsStore()
const def = computed(() => store.currentDef)
</script>

<template>
  <UModal
    :open="open"
    :title="`X-ray: ${def?.name ?? ''}`"
    description="What the casino never shows you: how the last spin was decided, and what the machine really pays back."
    :ui="{ content: 'max-w-2xl' }"
    @update:open="emit('update:open', $event)"
  >
    <template #body>
      <div
        v-if="def"
        class="space-y-4"
        data-test="xray"
      >
        <GameCascadeTrace v-if="def.family === 'cascade'" />
        <GameXrayContent />
      </div>
    </template>
  </UModal>
</template>
