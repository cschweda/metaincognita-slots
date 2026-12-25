<script setup lang="ts">
// The same tags server/plugins/seo.ts writes into each file, kept right as you move around.
import { pageSeo } from '~/utils/seo'

const route = useRoute()
const page = computed(() => pageSeo(route.path, route.query.m))
useHead({
  title: () => page.value?.title ?? 'Slots Simulator',
  link: () => page.value ? [{ rel: 'canonical', href: page.value.url }] : [],
  meta: () => page.value
    ? [
        { name: 'description', content: page.value.description },
        { name: 'robots', content: page.value.personal ? 'noindex, follow' : 'index, follow' },
        { property: 'og:title', content: page.value.title },
        { property: 'og:description', content: page.value.description },
        { property: 'og:url', content: page.value.url },
        { name: 'twitter:title', content: page.value.title },
        { name: 'twitter:description', content: page.value.description }
      ]
    : []
})
</script>

<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
