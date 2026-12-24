// app/components/cabinet/registry.ts
// Machines with a full cabinet of their own. A machine not listed here keeps the
// standard shell, so cabinets can ship one at a time.
import { defineAsyncComponent, type Component } from 'vue'

// The two vintage Ballys and Big Lulu share one cabinet; BALLY_THEMES sets them apart.
const bally = defineAsyncComponent(() => import('./bally/BallyCabinet.vue'))

// Diamond Doubler and Sevens Ablaze share one too; CLASSIC_THEMES sets them apart.
const stepper = defineAsyncComponent(() => import('./classic/StepperCabinet.vue'))

export interface CabinetEntry {
  component: Component
  /** page color behind and below the cabinet's scene */
  backdrop: string
}

const CABINETS: Record<string, CabinetEntry> = {
  'big-lulu': { component: bally, backdrop: 'linear-gradient(#0f2f38, #16060c 900px)' },
  'canal-royale': {
    component: defineAsyncComponent(() => import('./canal-royale/CanalRoyaleCabinet.vue')),
    backdrop: 'linear-gradient(#0a1450, #061a3a 900px)'
  },
  'diamond-doubler': { component: stepper, backdrop: 'linear-gradient(#0c2a6a, #061a4a 900px)' },
  'dragons-hoard': {
    component: defineAsyncComponent(() => import('./dragons-hoard/DragonsHoardCabinet.vue')),
    backdrop: 'linear-gradient(#1a0a5e, #14053a 900px)'
  },
  'thunderhoof': {
    component: defineAsyncComponent(() => import('./thunderhoof/ThunderhoofCabinet.vue')),
    backdrop: 'linear-gradient(#1a0a4a, #3a1008 900px)'
  },
  'high-roller-row': {
    component: defineAsyncComponent(() => import('./high-roller-row/HighRollerRowCabinet.vue')),
    backdrop: 'linear-gradient(#1a0658, #12042e 900px)'
  },
  'potion-party': {
    component: defineAsyncComponent(() => import('./potion-party/PotionPartyCabinet.vue')),
    backdrop: 'linear-gradient(#1c0a52, #12062a 900px)'
  },
  'ruby-of-gargoyle': {
    component: defineAsyncComponent(() => import('./ruby-of-gargoyle/RubyOfGargoyleCabinet.vue')),
    backdrop: 'linear-gradient(#12052e, #0e0420 900px)'
  },
  'series-e-3line': { component: bally, backdrop: 'linear-gradient(#3a1f10, #120602 900px)' },
  'series-e-multiplier': { component: bally, backdrop: 'linear-gradient(#2c3518, #0d1006 900px)' },
  'sevens-ablaze': { component: stepper, backdrop: 'linear-gradient(#3a040c, #7a1408 900px)' },
  'stock-rush': {
    component: defineAsyncComponent(() => import('./classic/StockRushCabinet.vue')),
    backdrop: 'linear-gradient(#0c0634, #0a0430 900px)'
  },
  'sugar-town': {
    component: defineAsyncComponent(() => import('./sugar-town/SugarTownCabinet.vue')),
    backdrop: 'linear-gradient(#2fb0ff, #2a9a78 900px)'
  },
  'temple-of-gold': {
    component: defineAsyncComponent(() => import('./temple-of-gold/TempleOfGoldCabinet.vue')),
    backdrop: 'linear-gradient(#0a2a6a, #04180f 900px)'
  },
  'thunder-vault': {
    component: defineAsyncComponent(() => import('./thunder-vault/ThunderVaultCabinet.vue')),
    backdrop: 'linear-gradient(#0b0f3a, #0a0a22 900px)'
  },
  'wonder-wheel': {
    component: defineAsyncComponent(() => import('./wonder-wheel/WonderWheelCabinet.vue')),
    backdrop: 'linear-gradient(#0a0638, #14052e 900px)'
  },
  'yeti-peak': {
    component: defineAsyncComponent(() => import('./yeti-peak/YetiPeakCabinet.vue')),
    backdrop: 'linear-gradient(#030a30, #3a6a9a 900px)'
  }
}

export function cabinetFor(id: string | null): CabinetEntry | null {
  return id === null ? null : CABINETS[id] ?? null
}
