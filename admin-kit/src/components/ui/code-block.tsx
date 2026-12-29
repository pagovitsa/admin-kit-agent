'use client'

import { cn } from '@/lib/cn'
import { useState } from 'react'
import { Button } from './button'

export function CodeBlock({
  className,
  code,
  language = 'Text',
}: {
  className?: string
  code: string
  language?: string
}) {
  const [message, setMessage] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setMessage('Copied')
    } catch {
      setMessage('Select and copy the text below')
    }
  }
  return (
    <figure className={cn('min-w-0 overflow-hidden rounded-xl border border-line', className)}>
      <figcaption className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-sm">
        {language}
        <span role="status" className="text-xs text-fg-muted">
          {message}
        </span>
        <Button variant="secondary" size="sm" onPress={copy}>
          Copy code
        </Button>
      </figcaption>
      <pre className="overflow-auto bg-muted p-4 text-sm" dir="ltr">
        <code>{code}</code>
      </pre>
    </figure>
  )
}
