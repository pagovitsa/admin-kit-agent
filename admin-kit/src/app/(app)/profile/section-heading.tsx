import type { ReactNode } from 'react'

/** Title block at the top of a profile section; `children` is the right-hand slot (status, action). */
export function SectionHeading({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3 border-b border-line pb-5">
      <div className="min-w-0">
        <h2 className="text-base leading-6 font-semibold tracking-[-0.2px] text-fg">{title}</h2>
        <p className="mt-0.5 text-sm leading-5 text-fg-subtle">{description}</p>
      </div>
      {children}
    </div>
  )
}
