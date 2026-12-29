'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** Follow appended and streaming messages until the reader scrolls away. */
export function MessageScroller({
  children,
  label,
  className,
}: {
  children: ReactNode
  label: string
  className?: string
}) {
  const view = useRef<HTMLDivElement>(null)
  const following = useRef(true)
  useEffect(() => {
    const node = view.current
    if (!node) return
    const observer = new ResizeObserver(() => {
      if (following.current) node.scrollTop = node.scrollHeight
    })
    observer.observe(node.firstElementChild!)
    return () => observer.disconnect()
  }, [])
  return (
    <div
      ref={view}
      role="log"
      tabIndex={0}
      aria-label={label}
      onScroll={(e) => {
        const el = e.currentTarget
        following.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24
      }}
      className={cn(
        'max-h-80 overflow-y-auto overscroll-contain rounded-lg p-2 focus-visible:ring-4',
        className,
      )}
    >
      <div className="space-y-4">{children}</div>
    </div>
  )
}
