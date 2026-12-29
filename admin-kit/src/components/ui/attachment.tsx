import type { ReactNode } from 'react'
import { Paperclip } from 'lucide-react'
import { ProgressBar } from './progress'
import { Item } from './item'

export function Attachment({
  className,
  name,
  metadata,
  progress,
  actions,
}: {
  className?: string
  name: string
  metadata?: string
  progress?: number
  actions?: ReactNode
}) {
  return (
    <Item
      className={className}
      title={name}
      media={<Paperclip aria-hidden="true" size={16} />}
      description={
        <>
          {metadata}
          {progress != null && <ProgressBar aria-label={name} value={progress} />}
        </>
      }
      actions={actions}
    />
  )
}
