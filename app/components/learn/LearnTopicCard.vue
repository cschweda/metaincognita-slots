<!-- app/components/learn/LearnTopicCard.vue -->
<script setup lang="ts">
defineProps<{ to: string, title: string, blurb: string, icon: string, /** read to the end */ done?: boolean }>()
</script>

<template>
  <NuxtLink
    :to="to"
    class="rounded-xl bg-neutral-900/70 border border-neutral-800 p-4 space-y-2 hover:border-amber-500/40 transition-colors block"
  >
    <UIcon
      :name="icon"
      class="w-5 h-5 text-amber-400"
    />
    <div class="font-semibold text-neutral-100">
      {{ title }}
      <span
        v-if="done"
        class="ml-1 text-sm font-normal text-emerald-400"
        data-test="lesson-done"
      >✓ Read</span>
    </div>
    <p class="text-sm text-neutral-400 leading-relaxed">
      {{ blurb }}
    </p>
  </NuxtLink>
</template>
