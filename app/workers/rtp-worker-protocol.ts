// app/workers/rtp-worker-protocol.ts
import type { ExactRtpReport } from '~/engine'
import type { ExactRtpOptions } from '~/engine/exactRtp'
import type { LdwExperimentResult } from '~/utils/ldwExperiment'
import type { MythsExperimentResult } from '~/utils/mythsExperiment'
import type { Crowd, NightStop } from '~/utils/nightOut'
import type { ShortVisits } from '~/utils/shortVisits'

export type RtpWorkerIncoming
  = | { type: 'exactRtp', reqId: number, machineId: string, opts: ExactRtpOptions }
    | { type: 'ldw', reqId: number }
    | { type: 'myths', reqId: number }
    | { type: 'visits', reqId: number, machineId: string, opts: { coins?: number, oddsLevel?: number } }
    | { type: 'nights', reqId: number, stops: NightStop[], mineCents: number, goalCents: number | null }

export type RtpWorkerOutgoing
  = | { type: 'result', reqId: number, report: ExactRtpReport }
    | { type: 'ldwResult', reqId: number, result: LdwExperimentResult }
    | { type: 'mythsResult', reqId: number, result: MythsExperimentResult }
    | { type: 'visitsResult', reqId: number, result: ShortVisits }
    | { type: 'nightsResult', reqId: number, result: Crowd }
    | { type: 'error', reqId: number, message: string }
