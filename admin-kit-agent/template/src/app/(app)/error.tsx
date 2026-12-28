'use client'

import { useEffect } from 'react'

import { ErrorState } from '@/components/ui/empty-state'

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-2 lg:px-6">
      <ErrorState
        titleAs="h2"
        title="This page could not be loaded"
        message="Something went wrong on our side. Try again, or pick another page from the menu."
        retryLabel="Try again"
        onRetry={retry}
      />
    </div>
  )
}
