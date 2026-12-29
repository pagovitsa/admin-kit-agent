'use client'

import { cn } from '@/lib/cn'
import {
  Slider as AriaSlider,
  SliderTrack,
  SliderFill,
  SliderThumb,
  SliderOutput,
  type SliderProps,
} from 'react-aria-components'
import { Label } from './field'

/** One value or a range. Supply distinct names for the range endpoints. */
export function Slider<T extends number | number[]>({
  className,
  label,
  thumbLabels,
  ...props
}: Omit<SliderProps<T>, 'children' | 'orientation' | 'className'> & {
  className?: string
  label: string
  thumbLabels?: string[]
}) {
  return (
    <AriaSlider
      {...props}
      className={cn(
        'grid min-w-0 grid-cols-[1fr_auto] items-center gap-2 data-disabled:opacity-50',
        className,
      )}
    >
      <Label>{label}</Label>
      <SliderOutput className="text-sm tabular-nums" />
      <SliderTrack className="relative col-span-2 mx-2 h-8 touch-none">
        {({ state }) => (
          <>
            <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-muted">
              <SliderFill className="absolute h-full rounded-full bg-brand" />
            </div>
            {state.values.map((_, i) => (
              <SliderThumb
                key={i}
                index={i}
                aria-label={
                  thumbLabels?.[i] ?? (state.values.length > 1 ? label + ' ' + (i + 1) : undefined)
                }
                className="top-1/2 size-5 rounded-full border-2 border-brand bg-card shadow-xs data-focus-visible:ring-4 data-focus-visible:ring-brand/20"
              />
            ))}
          </>
        )}
      </SliderTrack>
    </AriaSlider>
  )
}
