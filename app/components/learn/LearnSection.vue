<!-- app/components/learn/LearnSection.vue -->
<script setup lang="ts">
defineProps<{ title: string, /** the big number */ figure?: string, /** what it counts */ label?: string }>()
</script>

<template>
  <section>
    <h2>{{ title }}</h2>
    <p
      v-if="figure"
      class="figure"
    >
      <b>{{ figure }}</b>
      {{ label }}
    </p>
    <slot />
  </section>
</template>
