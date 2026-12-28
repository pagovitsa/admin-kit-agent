import { delay } from '@/lib/delay'

/** Test switch for a request: `error` rejects it, `empty` resolves with no data. */
export type Simulation = 'error' | 'empty'

export interface RequestOptions {
  simulate?: Simulation
}

/** Thrown by a mock request that could not be completed; `message` is safe to show. */
export class RequestError extends Error {
  constructor(resource: string) {
    super(`The ${resource} could not be loaded.`)
    this.name = 'RequestError'
  }
}

/**
 * Stands in for a network call: waits, then resolves with `value`.
 * `simulate: 'error'` rejects and `simulate: 'empty'` resolves with `empty`, so every state can be seen.
 */
export async function respond<T>(
  resource: string,
  latency: number,
  { simulate }: RequestOptions,
  value: T,
  empty: T,
): Promise<T> {
  await delay(latency)
  if (simulate === 'error') throw new RequestError(resource)
  return simulate === 'empty' ? empty : value
}

/** The part of a query key that separates simulated from real responses. */
export function scope(options: RequestOptions): { simulate: Simulation | null } {
  return { simulate: options.simulate ?? null }
}

/** A forced failure fails on every attempt, so retrying it only delays the error state. */
export function retryPolicy(options: RequestOptions): { retry?: false } {
  return options.simulate === 'error' ? { retry: false } : {}
}
