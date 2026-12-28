import type { ReactNode } from 'react'

import { Button, type ButtonProps } from '@/components/ui/button'
import { cn } from '@/lib/cn'

export interface SocialButtonProps extends Omit<ButtonProps, 'variant' | 'className'> {
  /** Provider name as it should be read, e.g. "Google". */
  provider: string
  /** The provider's mark, supplied by the app (an SVG or image). The kit ships no brand logos. */
  icon: ReactNode
  /** Replaces the default "Continue with {provider}" text. */
  children?: ReactNode
  className?: string
}

/** Outline button for third-party sign-in: provider mark plus "Continue with …". */
export function SocialButton({
  provider,
  icon,
  size = 'lg',
  className,
  children,
  ...props
}: SocialButtonProps) {
  return (
    <Button {...props} variant="secondary" size={size} className={cn('w-full', className)}>
      <span aria-hidden="true" className="flex shrink-0 items-center [&_img]:size-5">
        {icon}
      </span>
      <span className="min-w-0 truncate">{children ?? `Continue with ${provider}`}</span>
    </Button>
  )
}
