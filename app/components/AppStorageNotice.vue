<!-- app/components/AppStorageNotice.vue -->
<!-- Browsers don't say when a site's storage is running out. This does, with time to save a copy. -->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useTrophyStore } from '~/stores/trophies'
import { checkRoom, room } from '~/utils/storageRoom'
import { saveKeepsakes } from '~/utils/trophyFile'

const trophies = useTrophyStore()
/** put away at this level; getting worse brings it back */
const dismissed = ref('')
const show = computed(() => room.value !== 'fine' && dismissed.value !== room.value)
onMounted(checkRoom)
</script>

<template>
  <div
    v-if="show"
    role="alert"
    class="notice"
    data-test="storage-room"
  >
    <p v-if="room === 'full'">
      <b>This browser's storage is full, so new postcards and trophies aren't being saved.</b>
      Save a copy now. Then clear all postcards at the bottom of the Trophies page to make room.
    </p>
    <p v-else>
      <b>This browser's storage is nearly full.</b>
      Everything is still being saved, but it's a good time to save a copy of your postcards and trophies.
    </p>
    <div>
      <button
        type="button"
        class="main"
        data-test="storage-room-save"
        @click="saveKeepsakes(trophies)"
      >
        Save a copy
      </button>
      <button
        type="button"
        data-test="storage-room-close"
        @click="dismissed = room"
      >
        Close
      </button>
    </div>
  </div>
</template>

<style scoped>
.notice { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 20px; padding: 10px 16px; background: #ffd24a; color: #2c2140; font-size: 15px; line-height: 1.4; }
.notice p { flex: 1 1 320px; }
.notice div { display: flex; gap: 8px; }
button { min-height: 40px; padding: 4px 16px; border: 2px solid #2c2140; border-radius: 20px; font-weight: 600; cursor: pointer; }
.main { background: #2c2140; color: #fff; }
button:focus-visible { outline: 3px solid #2c2140; outline-offset: 2px; }
</style>
