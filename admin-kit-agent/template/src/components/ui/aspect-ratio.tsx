import type { ComponentProps } from 'react'

export function AspectRatio({
  ratio = 1,
  style,
  ...props
}: ComponentProps<'div'> & { ratio?: number }) {
  return (
    <div
      {...props}
      style={{
        position: 'relative',
        aspectRatio: Number.isFinite(ratio) && ratio > 0 ? ratio : 1,
        ...style,
      }}
    />
  )
}
