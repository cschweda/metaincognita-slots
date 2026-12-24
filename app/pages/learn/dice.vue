<!-- app/pages/learn/dice.vue -->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { HIGH_ROLLER_ROW } from '~/machines/high-roller-row'
import { DICE_THROWS, reachChance, runDiceExperiment, waysToThrow } from '~/utils/diceLesson'
import { formatPercent } from '~/utils/format'
import LearnSection from '~/components/learn/LearnSection.vue'
import LearnDisclosure from '~/components/learn/LearnDisclosure.vue'

const FACES = [1, 2, 3, 4, 5, 6]
const SUMS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
const sum = ref(7)
const ways = computed(() => waysToThrow(sum.value))

const cfg = HIGH_ROLLER_ROW.boardBonus!
const penthouse = cfg.spaces.findIndex(s => s.name === 'Penthouse')
const trip = reachChance(cfg, penthouse, cfg.rolls[3]!)

// after first paint, so the page never waits for 200,000 throws
const exp = ref<ReturnType<typeof runDiceExperiment> | null>(null)
onMounted(() => {
  exp.value = runDiceExperiment()
})
/** 19 times in 20, a fair pair of dice lands inside this range. */
const luck = (throws: number): string => {
  const wobble = 1.96 * Math.sqrt(5 / 36 / throws)
  return `${formatPercent(1 / 6 - wobble, 1)} to ${formatPercent(1 / 6 + wobble, 1)}`
}
const whole = (n: number): string => n.toLocaleString('en-US')
</script>

<template>
  <div class="px-4 py-8 max-w-[760px] mx-auto space-y-8">
    <nav class="text-xs text-neutral-400">
      <NuxtLink
        to="/learn"
        class="hover:text-amber-400"
      >← Learn</NuxtLink>
    </nav>
    <h1 class="text-3xl font-bold">
      Dice have no memory
    </h1>
    <p class="text-neutral-400 text-sm">
      High Roller Row sends you round a neon Strip on two dice. It feels like you are getting
      closer to the Penthouse. Are you?
    </p>

    <LearnSection
      title="All 36 throws"
      :headline="`${ways} in 36`"
      :headline-label="`Chance of throwing ${sum}`"
    >
      <template #intuition>
        <p>
          Two dice can land 36 ways, all equally likely. Pick a total to see which throws make
          it. A seven has six ways, so it comes up most. A two and a twelve have one each.
        </p>
      </template>
      <div
        class="flex flex-wrap gap-2"
        role="group"
        aria-label="Total of the two dice"
      >
        <UButton
          v-for="s in SUMS"
          :key="s"
          :variant="s === sum ? 'solid' : 'outline'"
          :aria-pressed="s === sum"
          color="primary"
          size="sm"
          data-test="sum"
          @click="sum = s"
        >
          {{ s }}
        </UButton>
      </div>
      <div
        class="grid grid-cols-6 gap-1 max-w-sm"
        aria-hidden="true"
      >
        <template
          v-for="a in FACES"
          :key="a"
        >
          <span
            v-for="b in FACES"
            :key="b"
            class="rounded border py-1 text-center text-sm font-mono"
            :class="a + b === sum ? 'border-amber-400 bg-amber-400 font-bold text-neutral-950' : 'border-neutral-800 bg-neutral-900 text-neutral-400'"
          >{{ a }}+{{ b }}</span>
        </template>
      </div>
    </LearnSection>

    <LearnSection
      title="“I keep missing it, so it must be next.”"
      :headline="exp ? `${formatPercent(exp.rows[0]!.sevens / exp.rows[0]!.throws, 1)} vs ${formatPercent(exp.rows[4]!.sevens / exp.rows[4]!.throws, 1)}` : 'throwing…'"
      headline-label="Chance of a seven right after a seven, and after 20 or more throws without one"
    >
      <template #intuition>
        <p>
          Here are {{ whole(DICE_THROWS) }} throws from the game's own dice, sorted by how long it
          had been since the last seven. If a seven could ever be "due", the chance would climb a
          lot from one row to the next. It doesn't: every row sits near
          {{ formatPercent(1 / 6, 1) }}, inside the wobble that luck alone allows. The last row has
          the fewest throws, so it wobbles most.
        </p>
      </template>
      <table
        v-if="exp"
        class="w-full text-sm"
        data-test="due"
      >
        <thead class="text-neutral-400 text-left">
          <tr>
            <th class="py-1 pr-2 font-normal">
              This throw came…
            </th>
            <th class="py-1 px-2 text-right font-normal">
              Throws
            </th>
            <th class="py-1 px-2 text-right font-normal">
              Sevens
            </th>
            <th class="py-1 pl-2 text-right font-normal">
              What luck allows
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-neutral-800/60">
          <tr
            v-for="r in exp.rows"
            :key="r.label"
          >
            <td class="py-1 pr-2 text-neutral-200">
              {{ r.label }}
            </td>
            <td class="py-1 px-2 text-right font-mono text-neutral-300">
              {{ whole(r.throws) }}
            </td>
            <td class="py-1 px-2 text-right font-mono text-amber-300">
              {{ formatPercent(r.sevens / r.throws, 1) }}
            </td>
            <td class="py-1 pl-2 text-right font-mono text-neutral-300">
              {{ luck(r.throws) }}
            </td>
          </tr>
        </tbody>
      </table>
      <p
        v-if="exp"
        class="text-neutral-300 leading-relaxed"
      >
        The longest wait was {{ exp.longestWait }} throws in a row without a seven. Long waits are
        what luck looks like. They are not the dice saving one up.
      </p>
    </LearnSection>

    <LearnSection
      title="Where you stand matters. What you missed doesn't."
      :headline="formatPercent(trip, 1)"
      headline-label="Chance that a five-roll trip lands on the Penthouse"
    >
      <template #intuition>
        <p>
          On the board, your next throw does depend on where you are. Seven spaces from the
          Penthouse, 6 of the 36 throws land on it. Two spaces away, only one does. One space
          away, none do, because two dice can't make a one.
        </p>
        <p>
          It does not depend on how many times you have sailed past it. Missing it on the last ten
          trips leaves the next trip at exactly the same {{ formatPercent(trip, 1) }}.
        </p>
      </template>
      <LearnDisclosure label="Show the math">
        <p>
          A trip starts at the {{ cfg.spaces[0]!.name }}, {{ penthouse }} spaces before the Penthouse.
          The page goes through all 36 throws from every space, for every roll you have left, and
          counts the trips that touch the Penthouse. Doubles don't use up a roll, so a trip can
          run longer than five throws.
        </p>
        <p>
          “What luck allows” is the range a fair pair of dice stays inside 19 times out of 20.
        </p>
        <p>
          The {{ whole(DICE_THROWS) }} throws are seeded: reload, and you get the same ones. The
          same test on slot reels is in
          <NuxtLink
            to="/learn/myths"
            class="text-amber-400 hover:text-amber-300 underline underline-offset-2"
          >Myths: due, hot and cold</NuxtLink>.
        </p>
      </LearnDisclosure>
    </LearnSection>
  </div>
</template>
