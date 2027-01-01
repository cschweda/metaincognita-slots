<!-- app/components/learn/LearnDisclosure.vue -->
<!-- A fold in the pamphlet: the sums, and the trade's own words. -->
<script setup lang="ts">
defineProps<{ label: string }>()
</script>

<template>
  <details>
    <summary>{{ label }}</summary>
    <div>
      <slot />
    </div>
  </details>
</template>
