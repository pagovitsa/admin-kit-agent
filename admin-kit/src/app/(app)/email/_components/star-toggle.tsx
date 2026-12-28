'use client'

import { Star } from 'lucide-react'
import { ToggleButton } from 'react-aria-components'

import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/cn'

/** Star switch for one email. The name says which email; the pressed state says whether it is starred. */
export function StarToggle({
  subject,
  isStarred,
  onChange,
  className,
}: {
  subject: string
  isStarred: boolean
  onChange: (isStarred: boolean) => void
  className?: string
}) {
  return (
    <ToggleButton
      aria-label={`Star “${subject}”`}
      isSelected={isStarred}
      onChange={onChange}
      className={cn(
        buttonVariants({ variant: 'ghost', size: 'xs', square: true }),
        'text-icon-subtle data-hovered:text-icon data-selected:text-warning',
        className,
      )}
    >
      <Star aria-hidden="true" strokeWidth={1.5} className={cn(isStarred && 'fill-current')} />
    </ToggleButton>
  )
}
