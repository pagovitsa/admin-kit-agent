'use client'

import { useCallback, useState, type ComponentProps } from 'react'

import { cn } from '@/lib/cn'

interface ScrollState {
  overflowing: boolean
  /** `id` of the table's caption, when it has one. */
  captionId: string | undefined
}

const FITS: ScrollState = { overflowing: false, captionId: undefined }

/**
 * Horizontal scroll wrapper so a wide table never makes the page scroll sideways.
 *
 * While its content overflows it is a keyboard stop (`tabIndex={0}`, arrow keys scroll) with a focus
 * outline, and a `region` named by the table's caption (or by `aria-label` / `aria-labelledby`).
 * A table that fits adds no tab stop. Overflow is measured after hydration, so the server HTML
 * and the first client render are the same.
 */
export function TableContainer({
  className,
  ref,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ...props
}: ComponentProps<'div'>) {
  const [scroll, setScroll] = useState(FITS)

  const attach = useCallback(
    (node: HTMLDivElement) => {
      const measure = () => {
        const overflowing =
          node.scrollWidth > node.clientWidth || node.scrollHeight > node.clientHeight
        const captionId = node.querySelector('caption')?.id || undefined
        setScroll((current) =>
          current.overflowing === overflowing && current.captionId === captionId
            ? current
            : { overflowing, captionId },
        )
      }

      // The container's own box does not change when its content grows, so its children are watched too.
      const resizeObserver = new ResizeObserver(measure)
      const observeBoxes = () => {
        resizeObserver.disconnect()
        resizeObserver.observe(node)
        for (const child of node.children) resizeObserver.observe(child)
      }
      const mutationObserver = new MutationObserver(observeBoxes)
      observeBoxes()
      mutationObserver.observe(node, { childList: true })

      const detach = typeof ref === 'function' ? ref(node) : undefined
      if (ref && typeof ref !== 'function') ref.current = node

      return () => {
        resizeObserver.disconnect()
        mutationObserver.disconnect()
        if (typeof detach === 'function') detach()
        else if (typeof ref === 'function') ref(null)
        else if (ref) ref.current = null
      }
    },
    [ref],
  )

  const labelledBy = ariaLabelledBy ?? (ariaLabel ? undefined : scroll.captionId)
  const named = Boolean(ariaLabel ?? labelledBy)

  return (
    <div
      data-slot="table-container"
      data-overflowing={scroll.overflowing || undefined}
      role={scroll.overflowing && named ? 'region' : undefined}
      tabIndex={scroll.overflowing ? 0 : undefined}
      {...props}
      ref={attach}
      aria-label={ariaLabel}
      aria-labelledby={scroll.overflowing || ariaLabelledBy ? labelledBy : undefined}
      className={cn(
        // `relative` keeps visually hidden children (absolutely positioned) inside this scroller,
        // so a wide table never makes the whole page scroll sideways.
        'relative w-full scrollbar-thin overflow-x-auto',
        // An inset outline, not a ring: it paints above filled header cells and is not clipped by the card.
        'outline-brand focus-visible:outline-2 focus-visible:-outline-offset-2',
        className,
      )}
    />
  )
}
