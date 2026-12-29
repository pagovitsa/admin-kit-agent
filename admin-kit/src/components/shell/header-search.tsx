'use client'

import { uiText } from '@/config/messages'
import { Search } from 'lucide-react'
import { useEffect, useId, useState, type ComponentProps } from 'react'
import { Button as AriaButton } from 'react-aria-components'

import { IconButton } from '@/components/ui/button'
import { CommandPalette, Kbd, type CommandPaletteGroup } from '@/components/ui/command-palette'
import { controlStyles } from '@/components/ui/field'
import { flattenNavigation } from '@/config/navigation'
import { cn } from '@/lib/cn'

import { headerControlStyles } from './header-control'

function buildGroups(): CommandPaletteGroup[] {
  const groups = new Map<string, CommandPaletteGroup>()
  for (const entry of flattenNavigation()) {
    let group = groups.get(entry.section)
    if (!group) {
      group = { heading: entry.section, items: [] }
      groups.set(entry.section, group)
    }
    group.items.push({
      id: entry.id,
      label: entry.parent ? `${entry.parent} › ${entry.label}` : entry.label,
      href: entry.href,
      icon: <entry.icon strokeWidth={1.5} />,
      keywords: entry.parent ? [entry.parent, entry.label] : undefined,
    })
  }
  return [...groups.values()]
}

const paletteGroups = buildGroups()

/** React Aria's Button drops `aria-keyshortcuts`; its `render` prop is the supported way to add it. */
function renderSearchTrigger(props: ComponentProps<'button'>) {
  return <button {...props} aria-keyshortcuts="Meta+K Control+K" />
}

/**
 * Page search for the header: an input-shaped trigger on xl and up, an icon button below.
 * Both open the command palette, as does ⌘K / Ctrl+K from anywhere.
 *
 * The wide trigger is named by its visible words, so what is shown is what is announced and what
 * voice control matches. The ellipsis is decorative. The ⌘K hint is exposed as `aria-keyshortcuts`
 * and drawn beside the button, not inside it, so it is not part of the button's label.
 */
export function HeaderSearch() {
  const [open, setOpen] = useState(false)
  const labelId = useId()

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return
      if (event.altKey || event.shiftKey) return
      event.preventDefault()
      setOpen((value) => !value)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <>
      <div className="relative hidden max-w-xs min-w-0 flex-1 xl:block">
        <AriaButton
          aria-labelledby={labelId}
          render={renderSearchTrigger}
          onPress={() => setOpen(true)}
          className={cn(
            controlStyles,
            'flex h-10 w-full min-w-0 items-center gap-2.5 ps-3 pe-12.5 text-left shadow-xs',
            'data-focused:border-brand data-hovered:border-line-strong',
          )}
        >
          <Search
            aria-hidden="true"
            strokeWidth={1.5}
            className="size-5 shrink-0 text-icon-subtle"
          />
          <span className="min-w-0 flex-1 truncate text-fg-subtle">
            <span id={labelId}>{uiText('Search pages')}</span>
            <span aria-hidden="true">…</span>
          </span>
        </AriaButton>
        <Kbd
          aria-hidden="true"
          className="pointer-events-none absolute end-3.25 top-1/2 -translate-y-1/2"
        >
          ⌘K
        </Kbd>
      </div>
      <IconButton
        aria-label={uiText('Search pages')}
        render={renderSearchTrigger}
        variant="secondary"
        size="lg"
        onPress={() => setOpen(true)}
        className={cn(headerControlStyles, 'xl:hidden')}
      >
        <Search strokeWidth={1.5} />
      </IconButton>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        groups={paletteGroups}
        label={uiText('Search pages')}
        placeholder={uiText('Search pages…')}
      />
    </>
  )
}
