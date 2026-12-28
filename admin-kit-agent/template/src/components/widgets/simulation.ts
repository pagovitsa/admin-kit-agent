import type { Simulation } from '@/services/request'

export type SearchParams = Record<string, string | string[] | undefined>

function listed(value: string | string[] | undefined): Set<string> {
  const entries = Array.isArray(value) ? value : [value ?? '']
  return new Set(
    entries.flatMap((entry) => entry.split(',')).map((entry) => entry.trim().toLowerCase()),
  )
}

/**
 * Reads the test switches of a dashboard from the URL: `?fail=sales,kpis` or `?fail=all` forces the
 * error state, `?empty=products` or `?empty=all` the empty state. `fail` wins when a widget is in both.
 */
export function readSimulations<W extends string>(
  searchParams: SearchParams,
  widgets: ReadonlyArray<W>,
): Partial<Record<W, Simulation>> {
  const failing = listed(searchParams.fail)
  const empty = listed(searchParams.empty)
  const simulations: Partial<Record<W, Simulation>> = {}
  for (const widget of widgets) {
    if (failing.has('all') || failing.has(widget)) simulations[widget] = 'error'
    else if (empty.has('all') || empty.has(widget)) simulations[widget] = 'empty'
  }
  return simulations
}
