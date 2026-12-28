'use client'

import type { ReactNode } from 'react'
import {
  Meter as AriaMeter,
  ProgressBar as AriaProgressBar,
  composeRenderProps,
  type MeterProps as AriaMeterProps,
  type ProgressBarProps as AriaProgressBarProps,
} from 'react-aria-components'

import { Label } from '@/components/ui/field'
import { cn } from '@/lib/cn'

export type ProgressTone = 'brand' | 'success' | 'warning' | 'danger' | 'info'
export type ProgressSize = 'sm' | 'md'

const fillStyles: Record<ProgressTone, string> = {
  brand: 'bg-brand',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  info: 'bg-info',
}

const strokeStyles: Record<ProgressTone, string> = {
  brand: 'text-brand',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  info: 'text-info',
}

const trackSizes: Record<ProgressSize, string> = {
  sm: 'h-1.5',
  md: 'h-2',
}

const rootStyles = 'flex w-full min-w-0 flex-col gap-2'
const valueStyles = 'shrink-0 text-sm leading-5 font-medium text-fg-subtle tabular-nums'

interface TrackProps {
  percentage: number
  size: ProgressSize
  tone: ProgressTone
  indeterminate?: boolean
}

function Track({ percentage, size, tone, indeterminate = false }: TrackProps) {
  return (
    <div className={cn('w-full overflow-hidden rounded-full bg-muted', trackSizes[size])}>
      <div
        className={cn(
          'h-full rounded-full transition-[width] duration-300',
          fillStyles[tone],
          indeterminate ? 'animate-pulse' : null,
        )}
        style={{ width: `${indeterminate ? 100 : percentage}%` }}
      />
    </div>
  )
}

interface HeaderProps {
  label: ReactNode
  valueText: string | undefined
}

function Header({ label, valueText }: HeaderProps) {
  if (!label) return null
  return (
    <div className="flex items-center justify-between gap-3">
      <Label className="min-w-0 truncate">{label}</Label>
      {valueText ? <span className={valueStyles}>{valueText}</span> : null}
    </div>
  )
}

export interface ProgressBarProps extends Omit<AriaProgressBarProps, 'children'> {
  /** Visible label with the value on the right. Without it, pass `aria-label`. */
  label?: ReactNode
  size?: ProgressSize
  tone?: ProgressTone
}

/** Progress of an operation over time. Use `isIndeterminate` when the amount is unknown. */
export function ProgressBar({
  label,
  size = 'md',
  tone = 'brand',
  className,
  ...props
}: ProgressBarProps) {
  return (
    <AriaProgressBar
      {...props}
      className={composeRenderProps(className, (value) => cn(rootStyles, value))}
    >
      {({ percentage, valueText, isIndeterminate }) => (
        <>
          <Header label={label} valueText={isIndeterminate ? undefined : valueText} />
          <Track
            percentage={percentage ?? 0}
            size={size}
            tone={tone}
            indeterminate={isIndeterminate}
          />
        </>
      )}
    </AriaProgressBar>
  )
}

export interface MeterProps extends Omit<AriaMeterProps, 'children'> {
  /** Visible label with the value on the right. Without it, pass `aria-label`. */
  label?: ReactNode
  size?: ProgressSize
  /** Pick the tone from the value in the caller (e.g. danger above 90% of quota); the value text stays visible. */
  tone?: ProgressTone
}

/** A quantity within a known range (storage used, quota, score). Not for task progress. */
export function Meter({ label, size = 'md', tone = 'brand', className, ...props }: MeterProps) {
  return (
    <AriaMeter
      {...props}
      className={composeRenderProps(className, (value) => cn(rootStyles, value))}
    >
      {({ percentage, valueText }) => (
        <>
          <Header label={label} valueText={valueText} />
          <Track percentage={percentage} size={size} tone={tone} />
        </>
      )}
    </AriaMeter>
  )
}

const CIRCLE_VIEWBOX = 32
const CIRCLE_STROKE = 3
const CIRCLE_RADIUS = (CIRCLE_VIEWBOX - CIRCLE_STROKE) / 2
const CIRCLE_LENGTH = 2 * Math.PI * CIRCLE_RADIUS

const circleSizes = {
  sm: 'size-8',
  md: 'size-12',
  lg: 'size-16',
} as const

const circleValueSizes = {
  sm: 'sr-only',
  md: 'relative text-xs leading-4',
  lg: 'relative text-sm leading-5',
} as const

export interface ProgressCircleProps extends Omit<AriaProgressBarProps, 'children' | 'aria-label'> {
  /** Required: there is no visible label, e.g. "Upload progress". */
  'aria-label': string
  size?: keyof typeof circleSizes
  tone?: ProgressTone
}

/** Circular progress. Shows the value in the centre at md and lg; spins when indeterminate. */
export function ProgressCircle({
  size = 'md',
  tone = 'brand',
  className,
  ...props
}: ProgressCircleProps) {
  return (
    <AriaProgressBar
      {...props}
      className={composeRenderProps(className, (value) =>
        cn(
          'relative inline-flex shrink-0 items-center justify-center',
          circleSizes[size],
          strokeStyles[tone],
          value,
        ),
      )}
    >
      {({ percentage, valueText, isIndeterminate }) => {
        const fraction = isIndeterminate ? 0.25 : Math.min(100, Math.max(0, percentage ?? 0)) / 100
        return (
          <>
            <span
              aria-hidden="true"
              className={cn('absolute inset-0', isIndeterminate ? 'animate-spin' : null)}
            >
              <svg
                viewBox={`0 0 ${CIRCLE_VIEWBOX} ${CIRCLE_VIEWBOX}`}
                fill="none"
                className="size-full -rotate-90"
              >
                <circle
                  cx={CIRCLE_VIEWBOX / 2}
                  cy={CIRCLE_VIEWBOX / 2}
                  r={CIRCLE_RADIUS}
                  strokeWidth={CIRCLE_STROKE}
                  className="stroke-muted"
                />
                <circle
                  cx={CIRCLE_VIEWBOX / 2}
                  cy={CIRCLE_VIEWBOX / 2}
                  r={CIRCLE_RADIUS}
                  strokeWidth={CIRCLE_STROKE}
                  strokeLinecap="round"
                  stroke="currentColor"
                  strokeDasharray={CIRCLE_LENGTH}
                  strokeDashoffset={CIRCLE_LENGTH * (1 - fraction)}
                  className="transition-[stroke-dashoffset] duration-300"
                />
              </svg>
            </span>
            {isIndeterminate ? null : (
              <span className={cn('font-medium text-fg tabular-nums', circleValueSizes[size])}>
                {valueText}
              </span>
            )}
          </>
        )
      }}
    </AriaProgressBar>
  )
}
