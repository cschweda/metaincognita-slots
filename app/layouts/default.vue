<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { followOtherTab } from '~/composables/useNight'
import { useTour } from '~/composables/useTour'
import { useSlotsStore } from '~/stores/slots'
import { TROPHY_KEY, useTrophyStore } from '~/stores/trophies'
import { setOnFloor, setPageHidden, wakeAudio } from '~/utils/audio'
import { eraOf } from '~/utils/era'
import { APP_VERSION } from '~/utils/version'

const store = useSlotsStore()
const route = useRoute()
const path = computed(() => route.path.replace(/(.)\/$/, '$1'))
const onFloor = computed(() => path.value === '/')
/** at one of the back room's machines */
const atVintage = computed(() => path.value === '/game' && store.currentMachineId !== null && eraOf(store.currentMachineId) === 'vintage')
const inBack = computed(() => path.value === '/back-room' || atVintage.value)

// The main area is the scroller and outlives page changes, so without this a
// machine opened from low on the floor starts scrolled past its own title.
const mainEl = ref<HTMLElement | null>(null)
watch(() => route.path, () => {
  if (route.hash === '') mainEl.value?.scrollTo(0, 0)
}, { flush: 'post' })

// A lesson counts as read once you have scrolled to the end of it.
const trophies = useTrophyStore()
const { step: tourStep } = useTour()
function onScroll(): void {
  const el = mainEl.value
  if (el === null || el.scrollTop <= 0) return
  if (el.scrollTop + el.clientHeight >= el.scrollHeight - 200) trophies.read(path.value)
}

// Mirror the store's announcement into a local ref, clearing it first so the
// rendered text always changes — otherwise screen readers suppress a duplicate
// (e.g. a pachislo replay or a zero-pay free spin at an unchanged balance).
const announced = ref('')
watch(() => store.liveAnnouncement, (msg) => {
  announced.value = ''
  void nextTick(() => {
    announced.value = msg
  })
})

// The casino is around you on the floor, in the back room, at every machine and by the trophies. Browsers allow
// sound only after a first click or key, so that is when the room comes alive.
watch([path, inBack], ([at, back]) => setOnFloor(['/', '/back-room', '/night', '/game', '/trophies'].includes(at), at !== '/game', back), { immediate: true })
// Not every touch counts (a scroll on a phone is refused), and a phone can take the sound
// away again later. So this listens for as long as the page is open.
const GESTURES = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'] as const
const LISTEN = { capture: true, passive: true }
const onHide = (): void => setPageHidden(document.hidden)
const onStorage = (e: StorageEvent): void => {
  if (e.key === TROPHY_KEY || e.key === null) trophies.reload()
  if (e.newValue === null) void followOtherTab(e.key, path.value)
}
onMounted(() => {
  window.addEventListener('storage', onStorage)
  for (const g of GESTURES) window.addEventListener(g, wakeAudio, LISTEN)
  document.addEventListener('visibilitychange', onHide)
  window.addEventListener('pageshow', onHide) // back from another page, kept in memory
})
onBeforeUnmount(() => {
  window.removeEventListener('storage', onStorage)
  for (const g of GESTURES) window.removeEventListener(g, wakeAudio, LISTEN)
  window.removeEventListener('pageshow', onHide)
  document.removeEventListener('visibilitychange', onHide)
})

const navItems = [
  { to: '/', icon: 'i-lucide-store', label: 'Floor' },
  { to: '/sim-lab', icon: 'i-lucide-flask-conical', label: 'Sim Lab' },
  { to: '/learn', icon: 'i-lucide-book-open', label: 'Learn' },
  { to: '/learn/glossary', icon: 'i-lucide-book-a', label: 'Glossary' },
  { to: '/history', icon: 'i-lucide-scroll-text', label: 'History' },
  { to: '/trophies', icon: 'i-lucide-trophy', label: 'Trophies' }
]
</script>

<template>
  <div class="h-screen flex flex-col bg-neutral-950 text-neutral-300">
    <nav
      aria-label="App"
      class="h-9 flex items-center justify-between px-3 bg-neutral-900 border-b border-neutral-800 shrink-0 z-50"
    >
      <div class="flex items-center gap-2">
        <!-- Out of the simulator entirely. Distinct from the "Floor" link beside
             it, which only goes back to this app's own machine index. -->
        <AppHubLink />
        <span
          class="h-4 w-px bg-neutral-800"
          aria-hidden="true"
        />
        <NuxtLink
          v-if="!onFloor"
          :to="atVintage ? '/back-room' : '/'"
          class="flex items-center gap-1 text-xs text-neutral-400 hover:text-neutral-200 transition-colors"
        >
          <UIcon
            name="i-lucide-arrow-left"
            class="w-3.5 h-3.5"
          />
          <span>{{ atVintage ? 'Back room' : 'Floor' }}</span>
        </NuxtLink>
        <span
          v-else
          class="text-xs text-neutral-400"
        >
          <span class="text-amber-500/80">Slots</span> Simulator
        </span>
      </div>
      <div class="flex items-center gap-3">
        <!-- each machine has its own big switches -->
        <template v-if="path !== '/game'">
          <AppSoundToggle :tight="!onFloor" />
          <AppSoundToggle
            v-if="onFloor || ['/trophies', '/back-room', '/night'].includes(path)"
            crowd
            :tight="!onFloor"
          />
        </template>
        <div
          v-if="store.phase === 'playing'"
          class="flex items-center gap-1"
        >
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 motion-safe:animate-pulse" />
          <!-- Below 640px the bar has to give something up to fit the hub exit.
               sr-only, not hidden — the status stays in the a11y tree. -->
          <span class="text-[10px] text-neutral-400 max-sm:sr-only">Session active</span>
        </div>
        <!-- the floor and History show their own, with more room -->
        <AppStartOver
          v-if="!onFloor && path !== '/history'"
          compact
        />
      </div>
    </nav>

    <div
      aria-live="polite"
      class="sr-only"
    >
      {{ announced }}
    </div>

    <AppStorageNotice />
    <!-- relative: without it, hidden screen-reader text deep in a long page makes
         the window itself scroll, and the bottom bar slides up with it -->
    <main
      ref="mainEl"
      class="relative flex-1 min-h-0 overflow-y-auto"
      @scroll.passive="onScroll"
    >
      <slot />
    </main>

    <AppTrophyToast />
    <LazyAppTour v-if="tourStep !== null" />

    <nav
      aria-label="Pages"
      class="h-9 flex items-center justify-between px-3 bg-neutral-900 border-t border-neutral-800 shrink-0"
    >
      <div class="flex items-center gap-4 max-sm:gap-3 max-[359px]:gap-2.5 whitespace-nowrap">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-1.5 text-xs transition-colors text-neutral-400 hover:text-neutral-300"
          active-class=""
          exact-active-class="text-amber-400 hover:text-amber-300"
        >
          <UIcon
            :name="item.icon"
            class="w-3.5 h-3.5 max-sm:hidden"
          />
          <span>{{ item.label }}</span>
        </NuxtLink>
      </div>
      <div class="flex items-center gap-3 min-w-0">
        <!-- Below 768px the bar has no room; sr-only keeps the disclaimer in the a11y tree. -->
        <span
          data-test="play-money"
          class="text-[10px] text-neutral-400 max-md:sr-only"
        >Play money only — bankrolls are fictitious</span>
        <span
          data-test="app-version"
          class="text-[10px] font-mono text-neutral-400 max-sm:hidden"
        >v{{ APP_VERSION }}</span>
        <a
          href="https://github.com/cschweda/metaincognita-slots"
          target="_blank"
          rel="noopener noreferrer"
          class="text-neutral-600 hover:text-neutral-400 transition-colors max-[359px]:hidden"
          aria-label="Source on GitHub"
        >
          <UIcon
            name="i-lucide-github"
            class="w-3.5 h-3.5"
          />
        </a>
      </div>
    </nav>
  </div>
</template>
