'use client'

import { useState } from 'react'

import { ErrorState } from '@/components/ui/empty-state'

/** Error state whose Retry button shows the pending state for a moment. */
export function RetryDemo() {
  const [isRetrying, setIsRetrying] = useState(false)

  return (
    <ErrorState
      title="Orders could not be loaded"
      message="The server took too long to answer. Your data is safe; try again in a moment."
      isRetrying={isRetrying}
      onRetry={() => {
        setIsRetrying(true)
        window.setTimeout(() => setIsRetrying(false), 1500)
      }}
    />
  )
}
