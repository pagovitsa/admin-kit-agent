'use client'

import { useSyncExternalStore } from 'react'

import { formatNumber } from '@/lib/format'

const PLACEHOLDER = '––'

/**
 * A clock the component can subscribe to. The reading is stored and changes only on a tick, so
 * every read between two ticks returns the same value, as `useSyncExternalStore` requires.
 */
let nowInSeconds: number | null = null
const listeners = new Set<() => void>()
let interval: number | undefined

function readClock() {
  nowInSeconds = Math.floor(Date.now() / 1000)
  for (const listener of listeners) listener()
}

function subscribe(onTick: () => void) {
  listeners.add(onTick)
  if (interval === undefined) {
    interval = window.setInterval(readClock, 1000)
    // First reading right after hydration, without waiting a second for the first tick.
    window.setTimeout(readClock, 0)
  }
  return () => {
    listeners.delete(onTick)
    if (listeners.size === 0) {
      window.clearInterval(interval)
      interval = undefined
      nowInSeconds = null
    }
  }
}

function getNowInSeconds(): number | null {
  return nowInSeconds
}

/** The server has no clock the browser would agree with, so it renders the placeholders. */
function getServerNow(): number | null {
  return null
}

function twoDigits(value: number): string {
  return String(value).padStart(2, '0')
}

/**
 * Days, hours, minutes and seconds until `target` (an ISO date-time, an instant: no time zone is
 * involved). The clock is read only in the browser: the server and the hydration pass render
 * placeholders of the same width, so the markup always matches and nothing shifts when the real
 * values arrive.
 */
export function Countdown({ target }: { target: string }) {
  const now = useSyncExternalStore(subscribe, getNowInSeconds, getServerNow)
  const remaining = now === null ? null : Math.max(0, Math.floor(Date.parse(target) / 1000) - now)

  const units = [
    {
      label: 'Days',
      value: remaining === null ? PLACEHOLDER : formatNumber(Math.floor(remaining / 86_400)),
    },
    {
      label: 'Hours',
      value: remaining === null ? PLACEHOLDER : twoDigits(Math.floor(remaining / 3600) % 24),
    },
    {
      label: 'Minutes',
      value: remaining === null ? PLACEHOLDER : twoDigits(Math.floor(remaining / 60) % 60),
    },
    { label: 'Seconds', value: remaining === null ? PLACEHOLDER : twoDigits(remaining % 60) },
  ]

  return (
    <div role="timer" aria-live="off" aria-label="Time until launch">
      <dl className="grid grid-cols-4 gap-2 sm:gap-3">
        {units.map((unit) => (
          <div
            key={unit.label}
            className="flex min-w-0 flex-col-reverse items-center rounded-xl border border-line bg-subtle px-1 py-3"
          >
            <dt className="mt-0.5 text-xs leading-4 text-fg-subtle">{unit.label}</dt>
            <dd className="text-2xl leading-8 font-semibold text-fg tabular-nums">{unit.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
