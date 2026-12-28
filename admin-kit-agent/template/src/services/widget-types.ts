/** Data shapes shared by the dashboards' mock services and the widgets in `src/components/widgets`. */

export type MetricFormat =
  'currency' | 'number' | 'compact' | 'percent' | 'duration' | 'milliseconds'

/** One headline figure of a KPI row. */
export interface Metric<Id extends string = string> {
  id: Id
  label: string
  /** Fractions for `percent`, seconds for `duration`. */
  value: number
  format: MetricFormat
  /** Change against the previous period, as a fraction: 0.043 is +4.3%. */
  delta: number
  /** Set to `down` when a falling value is the improvement (bounce rate, churn, latency). */
  improvesWhen?: 'up' | 'down'
}

/** One slice of a part-to-whole breakdown. A donut shows at most four. */
export interface ShareSlice {
  id: string
  label: string
  value: number
}

export const ACTIVITY_KINDS = [
  'created',
  'updated',
  'payment',
  'message',
  'alert',
  'member',
  'launch',
] as const

export type ActivityKind = (typeof ACTIVITY_KINDS)[number]

/** One entry of a "Recent activities" feed. */
export interface ActivityEvent {
  id: string
  kind: ActivityKind
  /** Who or what did it, e.g. a person or "Billing". */
  actor: string
  /** What happened, written to follow the actor: "closed the Northwind renewal". */
  summary: string
  /** ISO 8601, UTC. */
  at: string
}
