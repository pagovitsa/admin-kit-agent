'use client'

import { uiText } from '@/config/messages'
import { localeConfig } from '@/config/locale'
import { searchText } from '@/lib/search-text'
import { Command, defaultFilter } from 'cmdk'
import { ArrowDown, ArrowUp, CornerDownLeft, Search } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, type ComponentProps, type ReactNode } from 'react'
import { Dialog as AriaDialog, Modal, ModalOverlay } from 'react-aria-components'

import { modalOverlayStyles } from '@/components/ui/dialog'
import { cn } from '@/lib/cn'

export interface CommandPaletteItem {
  /** Unique across all groups. */
  id: string
  label: string
  /** Navigates on select (client-side). */
  href?: string
  /** Runs on select, before any navigation. */
  onSelect?: () => void
  /** Decorative icon element, e.g. `<Users />`. */
  icon?: ReactNode
  /** Extra words that should match this item, e.g. synonyms. */
  keywords?: string[]
}

export interface CommandPaletteGroup {
  heading: string
  items: CommandPaletteItem[]
}

export interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  groups: CommandPaletteGroup[]
  /** Accessible name of the dialog and its search field. */
  label?: string
  placeholder?: string
}

/** Keyboard key hint. For an icon-only key add visually hidden text (`sr-only`) naming the key. */
export function Kbd({ className, ...props }: ComponentProps<'kbd'>) {
  return (
    <kbd
      translate="no"
      {...props}
      className={cn(
        'inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-line bg-muted px-1 font-sans text-[11px] leading-4 font-medium text-fg-subtle [&_svg]:size-3',
        className,
      )}
    />
  )
}

interface CommandPaletteContentProps {
  groups: CommandPaletteGroup[]
  label: string
  placeholder: string
  onSelectItem: (item: CommandPaletteItem) => void
}

// Keep cmdk's fuzzy ranking, including matches on route IDs and synonyms.
const { interfaceLocale } = localeConfig
const normalize = (value: string) => searchText(value, interfaceLocale)
const filter: typeof defaultFilter =
  interfaceLocale.split('-')[0] === 'el'
    ? (id, query, keywords) =>
        defaultFilter(normalize(id), normalize(query), keywords?.map(normalize))
    : defaultFilter

function CommandPaletteContent({
  groups,
  label,
  placeholder,
  onSelectItem,
}: CommandPaletteContentProps) {
  const [query, setQuery] = useState('')

  return (
    <Command label={label} filter={filter} loop className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center gap-3 border-b border-line px-4 transition-[border-color] duration-150 focus-within:border-brand">
        <Search aria-hidden="true" strokeWidth={1.5} className="size-5 shrink-0 text-icon-subtle" />
        <Command.Input
          autoFocus
          value={query}
          onValueChange={setQuery}
          placeholder={placeholder}
          className="h-12 min-w-0 flex-1 bg-transparent text-sm leading-5 text-fg outline-none placeholder:text-fg-subtle"
        />
      </div>

      <Command.List className="max-h-[min(22rem,50vh)] scroll-py-1.5 scrollbar-thin overflow-y-auto overscroll-contain p-1.5">
        <Command.Empty className="px-3 py-10 text-center text-sm leading-5 text-fg-subtle">
          <p className="font-medium text-fg">
            {uiText('No results')}
            {query ? ` ${uiText('for')} “${query}”` : ''}
          </p>
          <p className="mt-1">{uiText('Check the spelling or try a shorter search.')}</p>
        </Command.Empty>

        {groups.map((group) => (
          <Command.Group
            key={group.heading}
            heading={group.heading}
            className="not-first:mt-1.5 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-1.5 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:leading-4 [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-fg-subtle"
          >
            {group.items.map((item) => (
              <Command.Item
                key={item.id}
                value={item.id}
                keywords={[item.label, ...(item.keywords ?? [])]}
                onSelect={() => onSelectItem(item)}
                className="group/command-item flex cursor-default items-center gap-3 rounded-lg px-3 py-2.5 text-sm leading-5 font-medium text-fg-muted select-none data-[selected=true]:bg-subtle data-[selected=true]:text-fg"
              >
                {item.icon ? (
                  <span
                    aria-hidden="true"
                    className="flex shrink-0 items-center text-icon-subtle group-data-[selected=true]/command-item:text-icon-muted [&_svg]:size-4"
                  >
                    {item.icon}
                  </span>
                ) : null}
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
              </Command.Item>
            ))}
          </Command.Group>
        ))}
      </Command.List>

      <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-4 py-2.5 text-xs leading-4 text-fg-subtle max-sm:hidden">
        <span className="flex items-center gap-1.5">
          <Kbd>
            <ArrowUp aria-hidden="true" strokeWidth={1.5} />
            <span className="sr-only">{uiText('Up arrow')}</span>
          </Kbd>
          <Kbd>
            <ArrowDown aria-hidden="true" strokeWidth={1.5} />
            <span className="sr-only">{uiText('Down arrow')}</span>
          </Kbd>
          {uiText('to navigate')}
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>
            <CornerDownLeft aria-hidden="true" strokeWidth={1.5} />
            <span className="sr-only">Enter</span>
          </Kbd>
          {uiText('to select')}
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>Esc</Kbd>
          {uiText('to close')}
        </span>
      </div>
    </Command>
  )
}

/**
 * Search-driven command menu (⌘K). The caller owns `open` and the shortcut that toggles it.
 * Selecting an item runs its `onSelect`, navigates to its `href`, then closes the palette.
 * The query resets every time it opens.
 */
export function CommandPalette({
  open,
  onOpenChange,
  groups,
  label = 'Command menu',
  placeholder = 'Search pages and actions…',
}: CommandPaletteProps) {
  const router = useRouter()

  function handleSelectItem(item: CommandPaletteItem) {
    item.onSelect?.()
    onOpenChange(false)
    if (item.href) router.push(item.href)
  }

  return (
    <ModalOverlay
      isOpen={open}
      onOpenChange={onOpenChange}
      isDismissable
      className={cn(modalOverlayStyles, 'flex items-start justify-center pt-[12vh]')}
    >
      <Modal
        className={cn(
          'flex max-h-[calc(var(--visual-viewport-height)_-_12vh_-_1rem)] w-full flex-col overflow-hidden sm:max-w-xl',
          'rounded-xl border border-line-subtle bg-overlay text-fg shadow-lg duration-200',
          'max-sm:max-w-[calc(100%-2rem)]',
          'data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-95',
          'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-95',
        )}
      >
        <AriaDialog aria-label={label} className="flex min-h-0 flex-1 flex-col outline-none">
          <CommandPaletteContent
            groups={groups}
            label={label}
            placeholder={placeholder}
            onSelectItem={handleSelectItem}
          />
        </AriaDialog>
      </Modal>
    </ModalOverlay>
  )
}
