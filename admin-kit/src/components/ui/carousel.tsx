'use client'

import useEmblaCarousel, { type UseEmblaCarouselType } from 'embla-carousel-react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  createContext,
  use,
  useCallback,
  useSyncExternalStore,
  type ComponentProps,
  type KeyboardEvent,
} from 'react'
import { Button as AriaButton } from 'react-aria-components'

import { IconButton, type IconButtonProps } from '@/components/ui/button'
import { cn } from '@/lib/cn'

type EmblaViewportRef = UseEmblaCarouselType[0]
type EmblaOptions = NonNullable<Parameters<typeof useEmblaCarousel>[0]>

type CarouselOrientation = 'horizontal' | 'vertical'

interface CarouselContextValue {
  viewportRef: EmblaViewportRef
  orientation: CarouselOrientation
  canScrollPrev: boolean
  canScrollNext: boolean
  selectedIndex: number
  snapCount: number
  scrollPrev: () => void
  scrollNext: () => void
  scrollTo: (index: number) => void
}

const CarouselContext = createContext<CarouselContextValue | null>(null)

function useCarousel(): CarouselContextValue {
  const context = use(CarouselContext)
  if (!context) throw new Error('Carousel parts must be rendered inside <Carousel>.')
  return context
}

const EDITABLE_SELECTOR = 'input, textarea, select, [contenteditable="true"]'

const getFalse = () => false
const getZero = () => 0

export interface CarouselProps extends Omit<ComponentProps<'section'>, 'aria-label'> {
  /** Required: names the carousel, e.g. "Customer stories". */
  'aria-label': string
  orientation?: CarouselOrientation
  /** Embla options (`loop`, `align`, `slidesToScroll`…). `axis` follows `orientation`. */
  options?: Omit<EmblaOptions, 'axis'>
}

/**
 * Slide carousel on Embla. Compose with CarouselContent > CarouselItem, CarouselPrevious,
 * CarouselNext and CarouselDots. Arrow keys move between slides while focus is inside.
 */
export function Carousel({
  orientation = 'horizontal',
  options,
  className,
  children,
  onKeyDown,
  ...props
}: CarouselProps) {
  const [viewportRef, api] = useEmblaCarousel({
    ...options,
    axis: orientation === 'horizontal' ? 'x' : 'y',
  })

  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!api) return () => {}
      api.on('select', onChange)
      api.on('reInit', onChange)
      return () => {
        api.off('select', onChange)
        api.off('reInit', onChange)
      }
    },
    [api],
  )

  const canScrollPrev = useSyncExternalStore(
    subscribe,
    () => api?.canScrollPrev() ?? false,
    getFalse,
  )
  const canScrollNext = useSyncExternalStore(
    subscribe,
    () => api?.canScrollNext() ?? false,
    getFalse,
  )
  const selectedIndex = useSyncExternalStore(
    subscribe,
    () => api?.selectedScrollSnap() ?? 0,
    getZero,
  )
  const snapCount = useSyncExternalStore(
    subscribe,
    () => api?.scrollSnapList().length ?? 0,
    getZero,
  )

  const scrollPrev = useCallback(() => api?.scrollPrev(), [api])
  const scrollNext = useCallback(() => api?.scrollNext(), [api])
  const scrollTo = useCallback((index: number) => api?.scrollTo(index), [api])

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    if (event.target instanceof HTMLElement && event.target.closest(EDITABLE_SELECTOR)) return
    const previousKey = orientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp'
    const nextKey = orientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown'
    if (event.key === previousKey) {
      event.preventDefault()
      scrollPrev()
    } else if (event.key === nextKey) {
      event.preventDefault()
      scrollNext()
    }
  }

  return (
    <CarouselContext
      value={{
        viewportRef,
        orientation,
        canScrollPrev,
        canScrollNext,
        selectedIndex,
        snapCount,
        scrollPrev,
        scrollNext,
        scrollTo,
      }}
    >
      <section
        aria-roledescription="carousel"
        data-slot="carousel"
        data-orientation={orientation}
        {...props}
        onKeyDown={handleKeyDown}
        className={cn('relative min-w-0', className)}
      >
        {children}
      </section>
    </CarouselContext>
  )
}

/** The viewport and track. Focusable, so the arrow keys work without tabbing to a button. */
export function CarouselContent({ className, ...props }: ComponentProps<'div'>) {
  const { viewportRef, orientation } = useCarousel()
  return (
    <div
      ref={viewportRef}
      tabIndex={0}
      data-slot="carousel-viewport"
      className="overflow-hidden rounded-xl ring-brand/20 outline-none focus-visible:ring-4"
    >
      <div
        data-slot="carousel-content"
        {...props}
        className={cn('flex', orientation === 'horizontal' ? '-ms-4' : '-mt-4 flex-col', className)}
      />
    </div>
  )
}

/** One slide. Full width by default; set `basis-1/2`, `md:basis-1/3`… to show several. */
export function CarouselItem({ className, ...props }: ComponentProps<'div'>) {
  const { orientation } = useCarousel()
  return (
    <div
      role="group"
      aria-roledescription="slide"
      data-slot="carousel-item"
      {...props}
      className={cn(
        'min-w-0 shrink-0 grow-0 basis-full',
        orientation === 'horizontal' ? 'ps-4' : 'pt-4',
        className,
      )}
    />
  )
}

type CarouselButtonProps = Omit<IconButtonProps, 'children' | 'aria-label' | 'onPress'> & {
  'aria-label'?: string
}

/** Goes to the previous slide; disabled on the first one unless the carousel loops. */
export function CarouselPrevious({
  variant = 'secondary',
  size = 'sm',
  'aria-label': ariaLabel = 'Previous slide',
  isDisabled,
  ...props
}: CarouselButtonProps) {
  const { canScrollPrev, scrollPrev } = useCarousel()
  return (
    <IconButton
      {...props}
      variant={variant}
      size={size}
      aria-label={ariaLabel}
      isDisabled={isDisabled || !canScrollPrev}
      onPress={scrollPrev}
    >
      <ChevronLeft strokeWidth={1.5} className="rtl:rotate-180" />
    </IconButton>
  )
}

/** Goes to the next slide; disabled on the last one unless the carousel loops. */
export function CarouselNext({
  variant = 'secondary',
  size = 'sm',
  'aria-label': ariaLabel = 'Next slide',
  isDisabled,
  ...props
}: CarouselButtonProps) {
  const { canScrollNext, scrollNext } = useCarousel()
  return (
    <IconButton
      {...props}
      variant={variant}
      size={size}
      aria-label={ariaLabel}
      isDisabled={isDisabled || !canScrollNext}
      onPress={scrollNext}
    >
      <ChevronRight strokeWidth={1.5} className="rtl:rotate-180" />
    </IconButton>
  )
}

interface CarouselDotProps {
  index: number
  isCurrent: boolean
  onSelect: (index: number) => void
}

function CarouselDot({ index, isCurrent, onSelect }: CarouselDotProps) {
  return (
    <AriaButton
      aria-label={`Go to slide ${index + 1}`}
      aria-current={isCurrent ? 'true' : undefined}
      onPress={() => onSelect(index)}
      className="group/dot flex size-6 items-center justify-center rounded-full ring-brand/20 outline-none data-focus-visible:ring-4"
    >
      <span
        className={cn(
          'h-2 rounded-full transition-[width,background-color] duration-200',
          isCurrent ? 'w-5 bg-brand' : 'w-2 bg-muted-strong group-data-hovered/dot:bg-fg-subtle',
        )}
      />
    </AriaButton>
  )
}

/** One button per slide position; the current one is wider as well as coloured. */
export function CarouselDots({ className, ...props }: Omit<ComponentProps<'div'>, 'children'>) {
  const { snapCount, selectedIndex, scrollTo } = useCarousel()
  if (snapCount < 2) return null
  return (
    <div
      role="group"
      aria-label="Choose slide"
      data-slot="carousel-dots"
      {...props}
      className={cn('flex items-center justify-center', className)}
    >
      {Array.from({ length: snapCount }, (_, index) => (
        <CarouselDot
          key={index}
          index={index}
          isCurrent={index === selectedIndex}
          onSelect={scrollTo}
        />
      ))}
    </div>
  )
}
