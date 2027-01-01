<!-- app/components/night/NightGoals.vue -->
<!-- Pick what you'd like to go home with, and see how that usually turns out. -->
<script setup lang="ts">
import { computed } from 'vue'
import { FLOOR } from '~/machines'
import { formatCents } from '~/utils/format'
import { GOAL_ODDS, GOALS } from '~/utils/nightGoal'
import type { Goal } from '~/utils/nightGoal'
import { PURSE_CENTS } from '~/utils/nightOut'

const goal = defineModel<Goal | null>({ required: true })
const choices = [
  ...GOALS.map(g => ({ value: g as Goal | null, label: formatCents(g), note: `win ${formatCents(g - PURSE_CENTS)}` })),
  { value: null, label: 'No goal', note: 'just a night out' }
]
/** Likeliest first. */
const rows = computed(() => {
  const at = GOALS.findIndex(g => g === goal.value)
  return at < 0
    ? []
    : FLOOR.flatMap((def) => {
        const odds = GOAL_ODDS[def.id]?.[at]
        return odds === undefined ? [] : [{ id: def.id, name: def.name, bet: formatCents(def.maxCoins * def.denominationCents), made: odds[0], broke: odds[1] }]
      }).sort((a, b) => b.made - a.made || a.broke - b.broke)
})
const best = computed(() => rows.value[0])
const worst = computed(() => rows.value.at(-1))
/** Big Lulu shows it, but only for the goals where it's true. */
const tooBig = computed(() => rows.value.some(r => r.id === 'big-lulu' && r.broke > r.made))
const moral = computed(() => tooBig.value ? ', and past a point it mostly means broke: look at Big Lulu' : '')
const count = (n: number): string => n === 0 ? 'almost nobody' : String(n)
</script>

<template>
  <fieldset class="goals">
    <legend>What would you like to go home with?</legend>
    <div class="picks">
      <label
        v-for="c in choices"
        :key="c.label"
        :class="{ 'is-on': goal === c.value }"
      >
        <input
          v-model="goal"
          type="radio"
          name="night-goal"
          :value="c.value"
        >
        <b>{{ c.label }}</b> <small>{{ c.note }}</small>
      </label>
    </div>
    <template v-if="best && worst">
      <p data-test="goal-odds">
        Of 100 people who play {{ best.name }} at {{ best.bet }} a spin and go home the moment they reach {{ formatCents(goal!) }}, <b>{{ count(best.made) }} make it</b> and <b>{{ count(best.broke) }} go{{ best.broke === 0 ? 'es' : '' }} broke</b>. Many who stay longer lose it again.
        On {{ worst.name }}, at {{ worst.bet }}, {{ count(worst.made) }} make{{ worst.made === 0 ? 's' : '' }} it and {{ count(worst.broke) }} go{{ worst.broke === 0 ? 'es' : '' }} broke.
      </p>
      <details>
        <summary>The odds on every machine</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">
                Out of 100 people
              </th>
              <th scope="col">
                A spin
              </th>
              <th scope="col">
                Make it
              </th>
              <th scope="col">
                Go broke
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="r in rows"
              :key="r.id"
            >
              <th scope="row">
                {{ r.name }}
              </th>
              <td>{{ r.bet }}</td>
              <td>{{ r.made === 0 ? 'under 1' : r.made }}</td>
              <td>{{ r.broke === 0 ? 'under 1' : r.broke }}</td>
            </tr>
          </tbody>
        </table>
        <p>
          These people stop as soon as they have their goal. Everybody else is still playing at midnight, usually with less than $200. A bigger bet gets you there sooner or broke sooner{{ moral }}. The house keeps its share either way.
        </p>
      </details>
    </template>
  </fieldset>
</template>

<style scoped>
.goals { min-width: 0; margin-top: 18px; }
legend { margin-bottom: 8px; font-size: 17px; font-weight: 700; }
.picks { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
label { position: relative; display: grid; place-content: center; min-height: 64px; padding: 6px 4px; border: 2px solid #b98a55; border-radius: 14px; text-align: center; line-height: 1.2; cursor: pointer; }
label:hover { border-color: #fff; }
label b { font-size: 20px; color: #fff; }
label small { font-size: 14px; }
.is-on { border-color: #ffb24a; background: #ffb24a; color: #2b130a; }
.is-on b { color: #2b130a; }
input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
label:has(:focus-visible) { outline: 3px solid #fff; outline-offset: 3px; }
p { max-width: 58ch; margin-top: 12px; font-size: 16px; line-height: 1.5; }
p b { color: #fff; }
summary { min-height: 32px; margin-top: 6px; padding: 4px 0; font-size: 16px; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
summary:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
table { width: 100%; margin-top: 6px; border-collapse: collapse; font-size: 15px; }
th, td { padding: 5px 6px; border-bottom: 1px solid #f7e3b533; text-align: right; font-variant-numeric: tabular-nums; }
th:first-child { text-align: left; }
tbody th { font-weight: 400; }
@media (max-width: 520px) { .picks { grid-template-columns: repeat(2, minmax(0, 1fr)); } th, td { padding-inline: 3px; } }
</style>
