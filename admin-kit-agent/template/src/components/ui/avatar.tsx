'use client'

import { Children, createContext, use, useState, type ComponentProps, type ReactNode } from 'react'

import { cn } from '@/lib/cn'

export type AvatarSize = 24 | 32 | 40 | 48 | 56 | 64
export type AvatarShape = 'circle' | 'rounded'
export type AvatarStatus = 'online' | 'away' | 'busy' | 'offline'

const sizeStyles: Record<AvatarSize, string> = {
  24: 'size-6 text-[10px] leading-none',
  32: 'size-8 text-xs leading-4',
  40: 'size-10 text-sm leading-5',
  48: 'size-12 text-base leading-6',
  56: 'size-14 text-lg leading-7',
  64: 'size-16 text-xl leading-7',
}

const shapeStyles: Record<AvatarShape, string> = {
  circle: 'rounded-full',
  rounded: 'rounded-lg',
}

const statusDotSizes: Record<AvatarSize, string> = {
  24: 'size-2',
  32: 'size-2.5',
  40: 'size-3',
  48: 'size-3',
  56: 'size-3.5',
  64: 'size-4',
}

const statusStyles: Record<AvatarStatus, string> = {
  online: 'bg-success',
  away: 'bg-warning',
  busy: 'bg-danger',
  offline: 'bg-muted-strong',
}

const statusLabels: Record<AvatarStatus, string> = {
  online: 'Online',
  away: 'Away',
  busy: 'Busy',
  offline: 'Offline',
}

const WHITESPACE = /\s+/

function getInitials(name: string): string {
  const words = name.trim().split(WHITESPACE).filter(Boolean)
  const first = words[0]
  if (!first) return '?'
  const last = words.length > 1 ? words[words.length - 1] : undefined
  const letters = [first, last].map((word) => (word ? (Array.from(word)[0] ?? '') : ''))
  return letters.join('').toUpperCase()
}

interface AvatarGroupContextValue {
  size: AvatarSize
  shape: AvatarShape
}

const AvatarGroupContext = createContext<AvatarGroupContextValue | null>(null)

export interface AvatarProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** The person or entity. Used as the image's text alternative and for the initials fallback. */
  name: string
  src?: string | null
  /** Pixel size. Inside an AvatarGroup the group's size wins. */
  size?: AvatarSize
  shape?: AvatarShape
  /** Presence dot. It is also announced as text, so it does not rely on colour. */
  status?: AvatarStatus
}

/** Picture of a person or entity. Falls back to initials when there is no image or it fails to load. */
export function Avatar({ name, src, size, shape, status, className, ...props }: AvatarProps) {
  const group = use(AvatarGroupContext)
  const resolvedSize = group?.size ?? size ?? 40
  const resolvedShape = group?.shape ?? shape ?? 'circle'

  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = Boolean(src) && failedSrc !== src

  return (
    <span
      data-slot="avatar"
      {...props}
      className={cn(
        'relative inline-flex shrink-0 align-middle select-none',
        sizeStyles[resolvedSize],
        shapeStyles[resolvedShape],
        className,
      )}
    >
      {showImage && src ? (
        // eslint-disable-next-line @next/next/no-img-element -- avatars come from arbitrary hosts and are tiny; next/image needs per-host config
        <img
          src={src}
          alt={name}
          width={resolvedSize}
          height={resolvedSize}
          loading="lazy"
          decoding="async"
          // An image can fail before hydration attaches `onError`; a broken image that is already
          // complete has no width, so the fallback is chosen when the node is attached too.
          ref={(node) => {
            if (node?.complete && node.naturalWidth === 0) setFailedSrc(src)
          }}
          onError={() => setFailedSrc(src)}
          className={cn('size-full bg-muted object-cover', shapeStyles[resolvedShape])}
        />
      ) : (
        <span
          role="img"
          aria-label={name}
          className={cn(
            'flex size-full items-center justify-center bg-brand-100 font-medium text-brand-strong',
            shapeStyles[resolvedShape],
          )}
        >
          <span aria-hidden="true">{getInitials(name)}</span>
        </span>
      )}
      {status ? (
        <span
          className={cn(
            'absolute end-0 bottom-0 rounded-full ring-2 ring-card',
            statusDotSizes[resolvedSize],
            statusStyles[status],
          )}
        >
          <span className="sr-only">{statusLabels[status]}</span>
        </span>
      ) : null}
    </span>
  )
}

export interface AvatarGroupProps extends ComponentProps<'div'> {
  /** Size and shape shared by every avatar in the group. */
  size?: AvatarSize
  shape?: AvatarShape
  /** Show at most this many avatars, then a "+N" chip for the rest. */
  max?: number
  /** Total number of people when only some avatars were loaded; drives the "+N" chip. */
  total?: number
  children: ReactNode
}

/** Overlapping stack of avatars. Give it an `aria-label` such as "Project members". */
export function AvatarGroup({
  size = 32,
  shape = 'circle',
  max,
  total,
  className,
  children,
  ...props
}: AvatarGroupProps) {
  const items = Children.toArray(children)
  const visible = max === undefined ? items : items.slice(0, Math.max(0, max))
  const hiddenCount = Math.max(total ?? items.length, items.length) - visible.length

  return (
    <AvatarGroupContext value={{ size, shape }}>
      <div
        role="group"
        data-slot="avatar-group"
        {...props}
        className={cn(
          'flex items-center -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-card',
          className,
        )}
      >
        {visible}
        {hiddenCount > 0 ? (
          <span
            className={cn(
              'relative inline-flex shrink-0 items-center justify-center bg-muted font-medium text-fg-muted tabular-nums ring-2 ring-card',
              sizeStyles[size],
              shapeStyles[shape],
            )}
          >
            <span aria-hidden="true">+{hiddenCount}</span>
            <span className="sr-only">{hiddenCount} more</span>
          </span>
        ) : null}
      </div>
    </AvatarGroupContext>
  )
}
