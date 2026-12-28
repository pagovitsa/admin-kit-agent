import type { ReactNode } from 'react'

/** Settings row: 40px icon tile, title and description on the left, one control on the right. */
export function SettingRow({
  icon,
  title,
  description,
  children,
}: {
  /** A lucide icon; decorative. */
  icon: ReactNode
  title: ReactNode
  description: ReactNode
  /** The control or status for this row. */
  children?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 py-4">
      <div className="flex min-w-0 items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-icon-muted [&_svg]:size-5"
        >
          {icon}
        </span>
        <div className="min-w-0">
          <p className="text-sm leading-5 font-medium wrap-anywhere text-fg">{title}</p>
          <p className="text-xs leading-4 wrap-anywhere text-fg-subtle">{description}</p>
        </div>
      </div>
      {children}
    </div>
  )
}
