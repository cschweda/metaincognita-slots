import type { MachineDef, SymbolId } from './types'

/** Throws with a readable message list if the def is malformed. */
export function validateMachineDef(def: MachineDef): void {
  const errors: string[] = []
  const known = new Set<SymbolId>(Object.keys(def.symbols))
  const checkSymbol = (s: SymbolId, where: string) => {
    if (!known.has(s)) errors.push(`${where}: unknown symbol "${s}"`)
  }

  if (def.maxCoins < 1) errors.push('maxCoins must be >= 1')
  if (def.denominationCents <= 0) errors.push('denominationCents must be > 0')

  switch (def.family) {
    case 'stepper': {
      if (def.physicalStrips.length !== def.virtualMaps.length) {
        errors.push(`reel count mismatch: ${def.physicalStrips.length} strips vs ${def.virtualMaps.length} virtual maps`)
      }
      def.physicalStrips.forEach((strip, r) => {
        strip.forEach(s => checkSymbol(s, `physicalStrips[${r}]`))
      })
      def.virtualMaps.forEach((vmap, r) => {
        const strip = def.physicalStrips[r]
        if (!strip) return
        const covered = new Set<number>()
        vmap.forEach((idx) => {
          if (!Number.isInteger(idx) || idx < 0 || idx >= strip.length) {
            errors.push(`virtual map [${r}] index ${idx} out of range 0..${strip.length - 1}`)
          } else {
            covered.add(idx)
          }
        })
        // Every physical stop must be weighted at least once: an unreferenced
        // stop can never land on the payline, so the modelled odds silently
        // diverge from the strip the player sees — virtually always a dropped-
        // index typo, not intent. Both shipped steppers cover all 22 stops; the
        // engine and the exact-RTP enumerator both draw from this same map.
        for (let i = 0; i < strip.length; i++) {
          if (!covered.has(i)) {
            errors.push(`virtual map [${r}] never references physical stop ${i} (unreachable on the payline)`)
          }
        }
      })
      if (def.wildSymbol !== null) checkSymbol(def.wildSymbol, 'wildSymbol')
      for (const entry of def.paytable) {
        if (entry.pay <= 0) errors.push(`paytable ${entry.id}: pay must be > 0`)
        if (entry.kind === 'allWild' && def.wildSymbol === null) {
          errors.push(`paytable ${entry.id}: allWild requires a wild symbol`)
        }
        if (entry.kind === 'allSame' || entry.kind === 'count') checkSymbol(entry.symbol, `paytable ${entry.id}`)
        if (entry.kind === 'anyOf') {
          entry.symbols.forEach(s => checkSymbol(s, `paytable ${entry.id}`))
          // wild substitution already applies inside anyOf matching; listing the
          // wild in symbols would double-apply it and silently corrupt the RTP
          if (def.wildSymbol !== null && entry.symbols.includes(def.wildSymbol)) {
            errors.push(`paytable ${entry.id}: anyOf symbols must not include the wild symbol`)
          }
        }
        if (entry.kind === 'count' && entry.symbol === def.wildSymbol) {
          errors.push(`paytable ${entry.id}: count entries must not target the wild symbol`)
        }
        // a progressive award without its matching meter config makes the
        // evaluator and the exact-RTP enumerator silently disagree
        if (entry.kind === 'allSame' && entry.progressiveAtMaxCoins === true && def.progressive?.kind !== 'percent') {
          errors.push(`paytable ${entry.id}: progressiveAtMaxCoins requires a percent progressive config`)
        }
      }
      break
    }
    case 'bally-em': {
      if (def.payMode === 'lines' && def.maxCoins > 3) {
        errors.push(`payMode 'lines' supports at most 3 coins/paylines (maxCoins ${def.maxCoins})`)
      }
      def.strips.forEach((strip, r) => {
        if (strip.length !== def.stops) {
          errors.push(`strips[${r}] length ${strip.length} != stops ${def.stops}`)
        }
        strip.forEach(s => checkSymbol(s, `strips[${r}]`))
      })
      for (const entry of def.paytable) {
        if (entry.pay <= 0) errors.push(`paytable ${entry.id}: pay must be > 0`)
        if (entry.kind === 'run') {
          checkSymbol(entry.symbol, `paytable ${entry.id}`)
          if (entry.length < 1 || entry.length > def.strips.length) {
            errors.push(`paytable ${entry.id}: run length ${entry.length} out of range`)
          }
          if (entry.progressive === 'live' && def.progressive?.kind !== 'dual') {
            errors.push(`paytable ${entry.id}: progressive 'live' requires a dual progressive config`)
          }
          if (entry.progressive === 'maxCoins' && def.progressive?.kind !== 'single') {
            errors.push(`paytable ${entry.id}: progressive 'maxCoins' requires a single progressive config`)
          }
        } else {
          checkSymbol(entry.symbol, `paytable ${entry.id}`)
        }
      }
      break
    }
    case 'video': {
      if (def.strips.length !== 5) errors.push(`video needs 5 strips, got ${def.strips.length}`)
      const L = def.strips[0]?.length ?? 0
      if (L !== 24) errors.push(`video strips must be 24 cells (full-cycle enumeration), got ${L}`)
      def.strips.forEach((strip, r) => {
        if (strip.length !== L) errors.push(`strips[${r}] length ${strip.length} != ${L}`)
        strip.forEach(s => checkSymbol(s, `strips[${r}]`))
      })
      const special = new Set<SymbolId>()
      if (def.wildSymbol !== null) {
        checkSymbol(def.wildSymbol, 'wildSymbol')
        special.add(def.wildSymbol)
        if (def.strips[0]!.includes(def.wildSymbol)) {
          errors.push('wild must not appear on reel 1 (line/ways anchoring rule)')
        }
      }
      if (def.scatter !== null) {
        checkSymbol(def.scatter.symbol, 'scatter')
        special.add(def.scatter.symbol)
        def.strips.forEach((strip, r) => {
          const pos = strip.flatMap((s, i) => s === def.scatter!.symbol ? [i] : [])
          for (let a = 0; a < pos.length; a++) {
            for (let b = a + 1; b < pos.length; b++) {
              const d = Math.abs(pos[a]! - pos[b]!)
              if (Math.min(d, L - d) < (def.rows ?? 3)) {
                errors.push(`strips[${r}]: scatter spacing under ${def.rows ?? 3} breaks the one-per-window invariant`)
              }
            }
          }
        })
        for (const k of Object.keys(def.scatter.pays)) {
          const n = Number(k)
          if (!Number.isInteger(n) || n < 1 || n > 5) errors.push(`scatter pays key ${k} out of range 1..5`)
        }
      }
      if (def.wildSymbol !== null && def.scatter !== null && def.wildSymbol === def.scatter.symbol) {
        errors.push('wildSymbol and scatter.symbol must be different symbols')
      }
      if (def.holdAndSpin !== null) {
        const h = def.holdAndSpin
        checkSymbol(h.orbSymbol, 'holdAndSpin.orbSymbol')
        checkSymbol(h.emptySymbol, 'holdAndSpin.emptySymbol')
        special.add(h.orbSymbol)
        special.add(h.emptySymbol)
        if (h.triggerCount < 1 || h.triggerCount > 15) errors.push('holdAndSpin.triggerCount out of range 1..15')
        if (h.respins < 1) errors.push('holdAndSpin.respins must be >= 1')
        if (h.respinOrbDenom < 1 || h.respinOrbNumer < 0 || h.respinOrbNumer > h.respinOrbDenom) {
          errors.push('holdAndSpin respin probability must be a proper fraction')
        }
        if (h.orbValues.length === 0) errors.push('holdAndSpin.orbValues must not be empty')
        let creditEntryCount = 0
        h.orbValues.forEach((v, i) => {
          if ('mult' in v) {
            if (v.mult < 2) errors.push(`holdAndSpin.orbValues[${i}]: multiplier mult must be >= 2`)
            if (v.weight <= 0) errors.push(`holdAndSpin.orbValues[${i}]: weight must be > 0`)
          } else {
            creditEntryCount++
            if (v.credits <= 0 || v.weight <= 0) errors.push(`holdAndSpin.orbValues[${i}]: credits and weight must be > 0`)
          }
        })
        if (creditEntryCount === 0) errors.push('holdAndSpin.orbValues must contain at least one credit entry')
        if (def.strips.some(s => s.includes(h.emptySymbol))) {
          errors.push('holdAndSpin.emptySymbol must not appear on strips')
        }
        if (def.progressive?.kind !== 'percent') {
          errors.push('holdAndSpin requires a percent progressive (the Grand)')
        }
        if (def.freeSpins !== null) errors.push('freeSpins and holdAndSpin are mutually exclusive in v0.2')
        if (!def.fixedBet) errors.push('holdAndSpin machines must be fixed bet')
      } else if (def.progressive !== null) {
        errors.push('video percent progressives are only paid by hold-and-spin (the Grand) in v0.2')
      }
      if (def.potBonus !== undefined) {
        const b = def.potBonus
        const whole = (n: number, min: number): boolean => Number.isInteger(n) && n >= min
        for (const s of [b.coinSymbol, b.emptySymbol]) {
          checkSymbol(s, 'potBonus')
          special.add(s)
          if (def.strips.some(strip => strip.includes(s))) errors.push(`potBonus: ${s} must not appear on strips`)
        }
        if (b.pots.length === 0) errors.push('potBonus.pots must not be empty')
        if (new Set(b.pots.map(p => p.effect)).size !== b.pots.length || new Set(b.pots.map(p => p.symbol)).size !== b.pots.length) {
          errors.push('potBonus.pots must have distinct symbols and effects')
        }
        for (const p of b.pots) {
          checkSymbol(p.symbol, 'potBonus.pots')
          special.add(p.symbol)
          def.strips.forEach((strip, r) => {
            if (strip.filter(s => s === p.symbol).length > 1) errors.push(`strips[${r}]: at most one ${p.symbol} pot coin per strip`)
          })
        }
        if (!whole(b.boilDenom, 2)) errors.push('potBonus.boilDenom must be a whole number >= 2')
        if (!whole(b.rows, 1) || !whole(b.tries, 1)) errors.push('potBonus rows and tries must be >= 1')
        if (!whole(b.startCoins, 1) || b.startCoins >= b.rows * 5) errors.push('potBonus.startCoins must leave empty cells')
        if (!whole(b.landNumer, 1) || !whole(b.landDenom, 2) || b.landNumer >= b.landDenom) {
          errors.push('potBonus landing chance must be a proper fraction')
        }
        if (b.coinValues.length === 0 || b.coinValues.some(v => !whole(v.credits, 1) || !whole(v.weight, 1))) {
          errors.push('potBonus.coinValues need positive whole credits and weights')
        }
        if (def.freeSpins !== null || def.holdAndSpin !== null) errors.push('potBonus cannot be combined with another bonus')
        if (!def.fixedBet) errors.push('potBonus machines must be fixed bet')
      }
      if (def.buildBonus !== undefined) {
        const b = def.buildBonus
        const whole = (n: number, min: number): boolean => Number.isInteger(n) && n >= min
        checkSymbol(b.symbol, 'buildBonus.symbol')
        special.add(b.symbol)
        if (b.buildings.length !== 3) errors.push('buildBonus needs a hut, a house and a castle')
        for (const s of [b.emptySymbol, ...b.buildings.map(x => x.symbol)]) {
          checkSymbol(s, 'buildBonus')
          special.add(s)
          if (def.strips.some(strip => strip.includes(s))) errors.push(`buildBonus: ${s} must not appear on strips`)
        }
        if (!whole(b.triggerCount, 1) || b.triggerCount > 15 || !whole(b.tries, 1)) errors.push('buildBonus trigger and tries out of range')
        if (!whole(b.landNumer, 1) || !whole(b.landDenom, 2) || b.landNumer >= b.landDenom) {
          errors.push('buildBonus hammer chance must be a proper fraction')
        }
        if (b.buildings.some(x => x.prizes.length === 0 || x.prizes.some(v => !whole(v.credits, 1) || !whole(v.weight, 1)))) {
          errors.push('buildBonus prizes need positive whole credits and weights')
        }
        if (def.freeSpins !== null || def.holdAndSpin !== null || def.potBonus !== undefined) {
          errors.push('buildBonus cannot be combined with another bonus')
        }
        if (!def.fixedBet) errors.push('buildBonus machines must be fixed bet')
      }
      if (def.rows === 4 && (
        def.betMode.kind !== 'ways' || def.holdAndSpin !== null || def.potBonus !== undefined
        || def.buildBonus !== undefined || def.boardBonus !== undefined || def.giant !== undefined
      )) errors.push('four rows need ways, and no lock bonus or giant')
      if (def.boardBonus !== undefined) {
        const b = def.boardBonus
        const whole = (n: number, min: number): boolean => Number.isInteger(n) && n >= min
        for (const s of [b.symbol, b.emptySymbol]) {
          checkSymbol(s, 'boardBonus')
          special.add(s)
        }
        if (def.strips.some(strip => strip.includes(b.emptySymbol))) errors.push(`boardBonus: ${b.emptySymbol} must not appear on strips`)
        const buys = Object.entries(b.rolls)
        if (buys.length === 0 || buys.some(([dice, rolls]) => !whole(Number(dice), 1) || !whole(rolls, 1))) errors.push('boardBonus.rolls need whole numbers')
        if (b.spaces.length < 13) errors.push('boardBonus needs 13 spaces or more: one roll must not lap the board')
        if (b.spaces[0]?.credits !== 0) errors.push('boardBonus: the start pays passCredits only')
        if (!whole(b.passCredits, 0) || b.spaces.some(s => !whole(s.credits, 0))) errors.push('boardBonus prizes must be whole credits')
        if (def.freeSpins !== null || def.holdAndSpin !== null || def.potBonus !== undefined || def.buildBonus !== undefined) {
          errors.push('boardBonus cannot be combined with another bonus')
        }
        if (!def.fixedBet) errors.push('boardBonus machines must be fixed bet')
      }
      if (def.giant !== undefined) {
        const g = def.giant
        if (def.betMode.kind !== 'lines') errors.push('giant symbols need paylines')
        if (!Number.isInteger(g.numer) || !Number.isInteger(g.denom) || g.numer < 1 || g.numer >= g.denom) {
          errors.push('giant chance must be a proper fraction')
        }
        const paying = new Set(def.paytable.map(e => e.symbol))
        for (const e of g.symbols) {
          checkSymbol(e.symbol, 'giant.symbols')
          if (e.symbol !== def.wildSymbol && !paying.has(e.symbol)) errors.push(`giant ${e.symbol} would never pay`)
          if (!Number.isInteger(e.weight) || e.weight < 1) errors.push('giant weights must be positive whole numbers')
        }
        if (g.symbols.length === 0) errors.push('giant.symbols must not be empty')
        if (def.freeSpins?.retrigger) errors.push('giant free games cannot retrigger: no scatter can land')
        if (def.scatter?.triggerCount != null && def.scatter.triggerCount < 3) errors.push('giant machines need 3 scatters: a giant leaves 2 reels')
        if (def.scatter !== null && Object.keys(def.scatter.pays).some(k => Number(k) < 3)) errors.push('giant machines pay scatters from 3 up')
        if (def.holdAndSpin !== null || def.potBonus !== undefined || def.buildBonus !== undefined || def.boardBonus !== undefined) errors.push('giant cannot be combined with a lock bonus')
      }
      if (def.freeSpins !== null) {
        if (def.scatter === null || def.scatter.triggerCount === null) {
          errors.push('freeSpins requires a scatter with a triggerCount')
        }
        const mults = def.freeSpins.wildMults
        if (mults !== undefined) {
          if (def.betMode.kind !== 'ways' || def.wildSymbol === null) errors.push('wildMults need a ways machine with a wild')
          if (mults.length === 0) errors.push('wildMults must not be empty')
          for (const w of mults) {
            checkSymbol(w.symbol, 'wildMults')
            special.add(w.symbol)
            if (def.strips.some(strip => strip.includes(w.symbol))) errors.push(`wildMults: ${w.symbol} must not appear on strips`)
            if (!Number.isInteger(w.mult) || w.mult < 1 || !Number.isInteger(w.weight) || w.weight < 1) errors.push('wildMults need whole multipliers and weights')
          }
        }
        if (def.freeSpins.count < 1 || def.freeSpins.multiplier < 1) {
          errors.push('freeSpins count and multiplier must be >= 1')
        }
      }
      if (def.betMode.kind === 'lines') {
        if (def.betMode.lines.length !== def.maxCoins) {
          errors.push(`lines count ${def.betMode.lines.length} != maxCoins ${def.maxCoins}`)
        }
        def.betMode.lines.forEach((pat, i) => {
          if (pat.length !== def.strips.length) errors.push(`lines[${i}] length ${pat.length} != 5`)
          pat.forEach((row) => {
            if (row < 0 || row > 2) errors.push(`lines[${i}] row ${row} out of range 0..2`)
          })
        })
      } else if (!def.fixedBet) {
        errors.push('ways machines must be fixed bet (the bet buys all ways)')
      }
      const bySymbol = new Map<SymbolId, Set<number>>()
      for (const e of def.paytable) {
        checkSymbol(e.symbol, `paytable ${e.id}`)
        if (e.pay <= 0) errors.push(`paytable ${e.id}: pay must be > 0`)
        if (special.has(e.symbol)) errors.push(`paytable ${e.id}: wild/scatter/orb symbols cannot pay as line symbols`)
        const set = bySymbol.get(e.symbol) ?? new Set<number>()
        set.add(e.length)
        bySymbol.set(e.symbol, set)
      }
      for (const [sym, lengths] of bySymbol) {
        if (!lengths.has(3) || !lengths.has(4) || !lengths.has(5) || lengths.size !== 3) {
          errors.push(`paytable for ${sym} must cover lengths 3, 4 and 5 (exact-run matching)`)
        }
      }
      break
    }
    case 'pachislo': {
      if (def.strips.length !== 3) errors.push(`pachislo needs 3 strips, got ${def.strips.length}`)
      def.strips.forEach((strip, r) => {
        if (strip.length !== 21) errors.push(`strips[${r}] length ${strip.length} != 21 stops`)
        strip.forEach(s => checkSymbol(s, `strips[${r}]`))
      })
      for (const [role, sym] of Object.entries(def.roles)) {
        checkSymbol(sym, `roles.${role}`)
      }
      if (def.strips[1]?.includes(def.roles.cherry) || def.strips[2]?.includes(def.roles.cherry)) {
        errors.push('cherry must only appear on reel 1 (control treats it as a left-reel win)')
      }
      const need: [number, SymbolId, string][] = [
        [0, def.roles.bell, 'bell'], [1, def.roles.bell, 'bell'], [2, def.roles.bell, 'bell'],
        [0, def.roles.watermelon, 'watermelon'], [1, def.roles.watermelon, 'watermelon'], [2, def.roles.watermelon, 'watermelon'],
        [0, def.roles.replay, 'replay'], [1, def.roles.replay, 'replay'], [2, def.roles.replay, 'replay'],
        [0, def.roles.seven, 'seven'], [1, def.roles.seven, 'seven'], [2, def.roles.seven, 'seven'],
        [2, def.roles.bar, 'bar']
      ]
      for (const [r, sym, name] of need) {
        if (!def.strips[r]?.includes(sym)) {
          errors.push(`combo symbol ${name} missing from reel ${r + 1} — its flag could never land`)
        }
      }
      if (def.slip !== 4) errors.push('slip must be exactly 4 (the control implements the 4-stop window)')
      if (def.maxCoins !== 3) errors.push('maxCoins must be 3 (normal games require the full bet in v0.2)')
      if (def.oddsLevels.length !== 6) errors.push(`need 6 odds levels, got ${def.oddsLevels.length}`)
      if (!Number.isInteger(def.defaultOddsLevel) || def.defaultOddsLevel < 1 || def.defaultOddsLevel > def.oddsLevels.length) {
        errors.push('defaultOddsLevel out of range')
      }
      def.oddsLevels.forEach((lv, i) => {
        const total = 3 * def.baseRates.cherryPerRow + def.baseRates.watermelon
          + def.baseRates.replay + lv.bell + lv.reg + lv.big
        if (lv.bell < 0 || lv.reg < 0 || lv.big < 0) errors.push(`oddsLevels[${i}]: negative rate`)
        if (total > 16384) errors.push(`oddsLevels[${i}]: rates sum ${total} exceeds the 16384 lottery`)
      })
      if (def.jac.perRound < 1 || def.jac.pay < 1 || def.jac.cost < 0) errors.push('jac config must be positive')
      if (def.bigRounds !== 3) errors.push('bigRounds must be 3 in v0.2 (interlude indices are typed 1|2)')
      const il = def.interlude
      if (il.weightDenom < 1 || il.bellWeight < 0 || il.endWeight < 1
        || il.bellWeight + il.endWeight > il.weightDenom) {
        errors.push('interlude weights must satisfy 0 <= bell, 1 <= end, bell+end <= denom')
      }
      if (il.maxBells < 1) errors.push('interlude.maxBells must be >= 1')
      break
    }
    case 'blackjack-reel': {
      // Flameout 21 (crash) validation.
      if (def.reels.length !== 5) errors.push(`blackjack-reel needs 5 reels, got ${def.reels.length}`)
      if (!known.has(def.climbSymbol)) errors.push(`climbSymbol "${def.climbSymbol}" not declared in symbols`)
      if (!known.has(def.crashSymbol)) errors.push(`crashSymbol "${def.crashSymbol}" not declared in symbols`)
      if (def.climbSymbol === def.crashSymbol) errors.push('climbSymbol and crashSymbol must differ')
      // Reels 0–1 are the deal: all 'CARD'.
      ;[0, 1].forEach((r) => {
        const reel = def.reels[r]
        if (reel && reel.some(s => s !== 'CARD')) errors.push(`reels[${r}]: deal reel must be all 'CARD' tokens`)
      })
      // Reels 2–4 are the climb: only climb/crash symbols, at least one of each.
      ;[2, 3, 4].forEach((r) => {
        const reel = def.reels[r]
        if (!reel) return
        if (reel.length === 0) errors.push(`reels[${r}]: climb reel must not be empty`)
        if (reel.some(s => s !== def.climbSymbol && s !== def.crashSymbol)) {
          errors.push(`reels[${r}]: climb reel may contain only climbSymbol/crashSymbol`)
        }
        if (!reel.includes(def.climbSymbol)) errors.push(`reels[${r}]: needs at least one CLIMB`)
        if (!reel.includes(def.crashSymbol)) errors.push(`reels[${r}]: needs at least one CRASH`)
      })
      // launchTable / velocityTable: non-empty, positive mults, catch-all (atLeast <= 0).
      const checkTable = (table: { atLeast: number, mult: number }[], name: string): void => {
        if (table.length === 0) {
          errors.push(`${name} must not be empty`)
          return
        }
        if (!table.some(e => e.atLeast <= 0)) errors.push(`${name} must include a catch-all entry (atLeast <= 0)`)
        table.forEach((e, i) => {
          if (!(e.mult > 0)) errors.push(`${name}[${i}]: mult must be > 0`)
        })
      }
      checkTable(def.launchTable, 'launchTable')
      checkTable(def.velocityTable, 'velocityTable')
      if (!(def.naturalLaunch > 0)) errors.push(`naturalLaunch must be > 0, got ${def.naturalLaunch}`)
      break
    }
    case 'lock-reel': {
      // Stop & Lock 777 (cash-collect) validation.
      if (def.reels.length !== 5) errors.push(`lock-reel needs 5 reels, got ${def.reels.length}`)
      if (!(def.rows >= 1)) errors.push(`rows must be >= 1, got ${def.rows}`)
      if (!known.has(def.sevenSymbol)) errors.push(`sevenSymbol "${def.sevenSymbol}" not declared in symbols`)
      if (!known.has(def.blankSymbol)) errors.push(`blankSymbol "${def.blankSymbol}" not declared in symbols`)
      const prizeIds = new Set<SymbolId>(Object.keys(def.prizes))
      // prizes: positive integer credit values.
      for (const [id, v] of Object.entries(def.prizes)) {
        if (!Number.isInteger(v) || v <= 0) errors.push(`prizes.${id}: value must be a positive integer`)
      }
      // cashValues: positive integer credit values.
      for (const [id, v] of Object.entries(def.cashValues)) {
        if (!Number.isInteger(v) || v <= 0) errors.push(`cashValues.${id}: value must be a positive integer`)
      }
      // Every symbol on a strip must be declared; every non-seven/blank/prize
      // symbol must be a cash symbol with a positive integer value.
      def.reels.forEach((strip, r) => {
        if (strip.length === 0) errors.push(`reels[${r}]: strip must not be empty`)
        if (strip.length <= def.rows) errors.push(`reels[${r}] length ${strip.length} must exceed rows ${def.rows}`)
        strip.forEach((s) => {
          checkSymbol(s, `reels[${r}]`)
          if (s === def.sevenSymbol || s === def.blankSymbol || prizeIds.has(s)) return
          const v = def.cashValues[s]
          if (v === undefined) errors.push(`reels[${r}]: cash symbol "${s}" missing from cashValues`)
          else if (!Number.isInteger(v) || v <= 0) errors.push(`reels[${r}]: cash symbol "${s}" must have a positive integer value`)
        })
      })
      // Dedicated bonus strips: exactly 5, non-empty, cash + SEVEN + BLANK only.
      // No prize/GRAND symbol may sit on a bonus strip — the GRAND is the grid-fill
      // award (bonus.grandOnFill) and putting it on a strip would double-count it.
      if (def.bonusReels.length !== 5) errors.push(`bonusReels needs 5 strips, got ${def.bonusReels.length}`)
      def.bonusReels.forEach((strip, r) => {
        if (strip.length === 0) errors.push(`bonusReels[${r}]: strip must not be empty`)
        strip.forEach((s) => {
          checkSymbol(s, `bonusReels[${r}]`)
          if (s === def.sevenSymbol || s === def.blankSymbol) return
          if (prizeIds.has(s)) {
            errors.push(`bonusReels[${r}]: prize symbol "${s}" not allowed on a bonus strip (GRAND is grid-fill only)`)
            return
          }
          const v = def.cashValues[s]
          if (v === undefined) errors.push(`bonusReels[${r}]: cash symbol "${s}" missing from cashValues`)
          else if (!Number.isInteger(v) || v <= 0) errors.push(`bonusReels[${r}]: cash symbol "${s}" must have a positive integer value`)
        })
      })
      if (!(def.bonus.respins >= 1)) errors.push('bonus.respins must be >= 1')
      if (!prizeIds.has(def.bonus.grandOnFill)) errors.push(`bonus.grandOnFill "${def.bonus.grandOnFill}" must be a prize id`)
      break
    }
    case 'wheel': {
      if (def.physicalStrips.length !== 3 || def.virtualMaps.length !== 3) {
        errors.push(`wheel family requires exactly 3 reels (got ${def.physicalStrips.length} strips / ${def.virtualMaps.length} maps)`)
      }
      def.physicalStrips.forEach((strip, r) => {
        strip.forEach(s => checkSymbol(s, `physicalStrips[${r}]`))
      })
      def.virtualMaps.forEach((vmap, r) => {
        const strip = def.physicalStrips[r]
        if (!strip) return
        const covered = new Set<number>()
        vmap.forEach((idx) => {
          if (!Number.isInteger(idx) || idx < 0 || idx >= strip.length) {
            errors.push(`virtual map [${r}] index ${idx} out of range 0..${strip.length - 1}`)
          } else {
            covered.add(idx)
          }
        })
        for (let i = 0; i < strip.length; i++) {
          if (!covered.has(i)) {
            errors.push(`virtual map [${r}] never references physical stop ${i} (unreachable on the payline)`)
          }
        }
      })
      checkSymbol(def.wheelSymbol, 'wheelSymbol')
      // The trigger lives on reel 3 ONLY — the arming odds the X-ray publishes
      // are P(WHEEL on reel 3); a stray WHEEL on reels 1-2 would silently pay
      // as a dead symbol and confuse every published number.
      def.physicalStrips.forEach((strip, r) => {
        if (r !== 2 && strip.includes(def.wheelSymbol)) {
          errors.push(`wheelSymbol "${def.wheelSymbol}" must appear on reel 3 only (found on reel ${r + 1})`)
        }
      })
      if (!def.physicalStrips[2]?.includes(def.wheelSymbol)) {
        errors.push(`wheelSymbol "${def.wheelSymbol}" missing from reel 3`)
      }
      if (def.wedges.length !== 24) {
        errors.push(`the wheel must have exactly 24 wedges (got ${def.wedges.length})`)
      }
      const seenCredits = new Set<number>()
      for (const wedge of def.wedges) {
        if (!Number.isInteger(wedge.credits) || wedge.credits <= 0) {
          errors.push(`wedge credits must be positive integers (got ${wedge.credits})`)
        }
        if (!Number.isInteger(wedge.weight) || wedge.weight <= 0) {
          errors.push(`wedge weight must be a positive integer (got ${wedge.weight} for ${wedge.credits})`)
        }
        // distinct values keep the per-wedge breakdown rows (wedge-<credits>)
        // one-to-one with wedges — the PAR sheet and floor card rely on it
        if (seenCredits.has(wedge.credits)) {
          errors.push(`duplicate wedge credit value ${wedge.credits}`)
        }
        seenCredits.add(wedge.credits)
      }
      if (def.wildSymbol !== null) checkSymbol(def.wildSymbol, 'wildSymbol')
      for (const entry of def.paytable) {
        if (entry.pay <= 0) errors.push(`paytable ${entry.id}: pay must be > 0`)
        if (entry.kind === 'allSame' && entry.progressiveAtMaxCoins === true) {
          errors.push(`paytable ${entry.id}: wheel family has no progressive — progressiveAtMaxCoins is invalid`)
        }
        if (entry.kind === 'allSame' || entry.kind === 'count') checkSymbol(entry.symbol, `paytable ${entry.id}`)
        if (entry.kind === 'anyOf') entry.symbols.forEach(s => checkSymbol(s, `paytable ${entry.id}`))
      }
      break
    }
    case 'cascade': {
      // Temple of Gold (tumbling scatter-pays) validation.
      const cells = def.cols * def.rows
      if (def.cols < 1) errors.push(`cols must be >= 1, got ${def.cols}`)
      if (def.rows < 1) errors.push(`rows must be >= 1, got ${def.rows}`)
      if (!Number.isInteger(def.minMatch) || def.minMatch < 1 || def.minMatch > cells) {
        errors.push(`minMatch ${def.minMatch} out of range 1..${cells}`)
      }
      // weights: every entry declared, a positive integer; the idol included.
      const weightIds = new Set<SymbolId>(Object.keys(def.weights))
      for (const [id, w] of Object.entries(def.weights)) {
        checkSymbol(id, `weights.${id}`)
        if (!Number.isInteger(w) || w <= 0) errors.push(`weights.${id}: must be a positive integer`)
      }
      checkSymbol(def.idolSymbol, 'idolSymbol')
      if (!weightIds.has(def.idolSymbol)) errors.push('idolSymbol must have a draw weight')
      if (def.paytable[def.idolSymbol] !== undefined) errors.push('idolSymbol must not be a paying symbol (no paytable entry)')
      if (!Number.isInteger(def.grandTrigger) || def.grandTrigger < 1 || def.grandTrigger > cells) {
        errors.push(`grandTrigger ${def.grandTrigger} out of range 1..${cells}`)
      }
      // paytable: each paying symbol is drawable and has ascending tiers >= minMatch.
      const payIds = Object.keys(def.paytable)
      if (payIds.length === 0) errors.push('paytable must have at least one paying symbol')
      for (const [sym, tiers] of Object.entries(def.paytable)) {
        checkSymbol(sym, `paytable.${sym}`)
        if (!weightIds.has(sym)) errors.push(`paytable.${sym}: paying symbol must have a draw weight`)
        if (tiers.length === 0) errors.push(`paytable.${sym}: needs at least one tier`)
        let prev = -1
        tiers.forEach((t, i) => {
          if (!Number.isInteger(t.countAtLeast) || t.countAtLeast < def.minMatch || t.countAtLeast > cells) {
            errors.push(`paytable.${sym}[${i}]: countAtLeast ${t.countAtLeast} out of range ${def.minMatch}..${cells}`)
          }
          if (t.countAtLeast <= prev) errors.push(`paytable.${sym}[${i}]: tiers must be strictly ascending by countAtLeast`)
          prev = t.countAtLeast
          if (!(t.pay > 0)) errors.push(`paytable.${sym}[${i}]: pay must be > 0`)
        })
      }
      if (def.multiplierLadder.length === 0) errors.push('multiplierLadder must not be empty')
      def.multiplierLadder.forEach((m, i) => {
        if (!(m >= 1)) errors.push(`multiplierLadder[${i}]: must be >= 1`)
      })
      if (!Number.isInteger(def.maxTumbles) || def.maxTumbles < 1) errors.push(`maxTumbles ${def.maxTumbles} must be a positive integer`)
      // The Grand is integral to the family — the idol can only pay through a percent meter.
      if (def.progressive === null) errors.push('cascade requires a percent progressive (the Grand)')
      break
    }
    default: {
      const exhaustive: never = def
      throw new Error(`unhandled machine family: ${(exhaustive as MachineDef).family}`)
    }
  }

  if (errors.length > 0) {
    throw new Error(`Invalid machine "${def.id}":\n  - ${errors.join('\n  - ')}`)
  }
}
