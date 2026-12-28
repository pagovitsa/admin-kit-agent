/** Resolves after `ms` milliseconds. Used by the mock services to imitate network latency. */
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}
