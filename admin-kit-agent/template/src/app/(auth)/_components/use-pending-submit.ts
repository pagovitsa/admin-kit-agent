'use client'

import { useEffect, useRef, useState } from 'react'

const SUBMIT_DELAY_MS = 1200

/**
 * Stands in for a request. `run(done)` keeps `isPending` true for a moment, then calls `done`.
 * Calls made while one is pending are ignored, so a form cannot be submitted twice.
 */
export function usePendingSubmit() {
  const [isPending, setIsPending] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function run(done: () => void) {
    if (isPending) return
    setIsPending(true)
    timer.current = window.setTimeout(() => {
      setIsPending(false)
      done()
    }, SUBMIT_DELAY_MS)
  }

  return { isPending, run }
}
