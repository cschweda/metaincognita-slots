<!-- app/pages/learn/dice.vue -->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { HIGH_ROLLER_ROW } from '~/machines/high-roller-row'
import { DICE_THROWS, reachChance, runDiceExperiment, waysToThrow } from '~/utils/diceLesson'
import { formatPercent } from '~/utils/format'
import LearnPamphlet from '~/components/learn/LearnPamphlet.vue'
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
  <LearnPamphlet to="/learn/dice">
    <p>High Roller Row sends you round a neon Strip on two dice. It feels as if you're getting closer to the Penthouse. Are you?</p>
    <LearnSection
      title="All 36 throws"
      :figure="`${ways} in 36`"
      :label="`Chance of throwing ${sum}`"
    >
      <p>Two dice can land 36 ways, all equally likely. Pick a total to see which throws make it. A seven has six ways, so it comes up most. A two and a twelve have one each.</p>
      <div
        class="picks"
        role="group"
        aria-label="Total of the two dice"
      >
        <button
          v-for="s in SUMS"
          :key="s"
          type="button"
          :aria-pressed="s === sum"
          data-test="sum"
          @click="sum = s"
        >
          {{ s }}
        </button>
      </div>
      <div
        class="throws"
        aria-hidden="true"
      >
        <template
          v-for="a in FACES"
          :key="a"
        >
          <span
            v-for="b in FACES"
            :key="b"
            :class="{ on: a + b === sum }"
          >{{ a }}+{{ b }}</span>
        </template>
      </div>
    </LearnSection>
    <LearnSection
      title="“I keep missing it, so it must be next.”"
      :figure="exp ? `${formatPercent(exp.rows[0]!.sevens / exp.rows[0]!.throws, 1)} and ${formatPercent(exp.rows[4]!.sevens / exp.rows[4]!.throws, 1)}` : 'Throwing…'"
      label="Chance of a seven right after a seven, and after 20 or more throws without one"
    >
      <p>Here are {{ whole(DICE_THROWS) }} throws from the game's own dice, sorted by how long it had been since the last seven. If a seven could ever be due, the chance would climb a lot from one row to the next. It doesn't. Every row sits near {{ formatPercent(1 / 6, 1) }}, inside the wobble that luck alone allows.</p>
      <table
        v-if="exp"
        data-test="due"
      >
        <thead><tr><th>This throw came…</th><th>Throws</th><th>Sevens</th><th>What luck allows</th></tr></thead><tbody>
          <tr
            v-for="r in exp.rows"
            :key="r.label"
          >
            <td>{{ r.label }}</td><td>{{ whole(r.throws) }}</td><td>{{ formatPercent(r.sevens / r.throws, 1) }}</td><td>{{ luck(r.throws) }}</td>
          </tr>
        </tbody>
      </table>
      <p v-if="exp">
        The longest wait was {{ exp.longestWait }} throws in a row without a seven. Long waits are what luck looks like. They're not the dice saving one up.
      </p>
    </LearnSection>
    <LearnSection
      title="Where you stand matters. What you missed doesn't."
      :figure="formatPercent(trip, 1)"
      label="Chance that a five-roll trip lands on the Penthouse"
    >
      <p>On the board, your next throw does depend on where you are. Seven spaces from the Penthouse, 6 of the 36 throws land on it. Two spaces away, only one does. One space away, none do, because two dice can't make a one.</p>
      <p>It doesn't depend on how many times you've sailed past it. Miss it on ten trips, and the next trip still has exactly the same {{ formatPercent(trip, 1) }}.</p>
      <LearnDisclosure label="Show the math">
        <p>A trip starts at the {{ cfg.spaces[0]!.name }}, {{ penthouse }} spaces before the Penthouse. We go through all 36 throws from every space, for every roll you have left, and count the trips that touch the Penthouse. Doubles don't use up a roll, so a trip can run longer than five throws.</p>
        <p>“What luck allows” is the range a fair pair of dice stays inside 19 times out of 20. You get the same {{ whole(DICE_THROWS) }} throws every time you open this page.</p>
        <p>The same test on slot reels is in <NuxtLink to="/learn/myths">Is a machine ever due to pay?</NuxtLink></p>
      </LearnDisclosure>
    </LearnSection>
  </LearnPamphlet>
</template>

<style scoped>
.throws { display: grid; grid-template-columns: repeat(6, 1fr); gap: 4px; max-width: 380px; font-size: 15px; text-align: center; }
.throws span { padding: 4px 0; border: 1px solid #33130a33; border-radius: 4px; }
.throws .on { background: #a12a14; color: #fff; font-weight: 700; }
</style>
