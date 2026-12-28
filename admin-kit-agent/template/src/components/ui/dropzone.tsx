'use client'

import { File as FileIcon, Upload } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import {
  DropZone as AriaDropZone,
  FileTrigger,
  Text,
  composeRenderProps,
  type DropZoneProps as AriaDropZoneProps,
} from 'react-aria-components'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

/**
 * Dashed drop target. Keyboard and screen-reader users can focus it and paste or drop with the
 * keyboard. It must contain a `<Text slot="label">`, which names it. Most screens want FileDropZone.
 */
export function DropZone({ className, ...props }: AriaDropZoneProps) {
  return (
    <AriaDropZone
      {...props}
      className={composeRenderProps(className, (value) =>
        cn(
          'flex min-w-0 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-line-strong bg-subtle px-6 py-8 text-center',
          'transition-[background-color,border-color,box-shadow] duration-150 outline-none',
          'data-hovered:bg-muted',
          'data-focus-visible:border-brand data-focus-visible:ring-4 data-focus-visible:ring-brand/20',
          'data-drop-target:border-brand data-drop-target:bg-tone-brand-bg data-drop-target:ring-4 data-drop-target:ring-brand/20',
          'data-disabled:bg-disabled data-disabled:text-fg-disabled',
          value,
        ),
      )}
    />
  )
}

type DropEvent = Parameters<NonNullable<AriaDropZoneProps['onDrop']>>[0]

function matchesAccepted(file: File, accepted: readonly string[] | undefined): boolean {
  if (!accepted || accepted.length === 0) return true
  const name = file.name.toLowerCase()
  return accepted.some((entry) => {
    const rule = entry.trim().toLowerCase()
    if (rule.startsWith('.')) return name.endsWith(rule)
    if (rule.endsWith('/*')) return file.type.startsWith(rule.slice(0, -1))
    return file.type === rule
  })
}

export interface FileDropZoneProps extends Omit<AriaDropZoneProps, 'children' | 'onDrop'> {
  /** Names the drop target, e.g. "Drag and drop an invoice here". */
  label?: ReactNode
  /** Constraints shown under the label, e.g. "PDF or PNG, up to 10 MB". */
  description?: ReactNode
  /** Text of the button that opens the system file dialog. */
  browseLabel?: string
  /** MIME types (`image/png`, `image/*`) or extensions (`.pdf`). Applies to dropped files too. */
  acceptedFileTypes?: readonly string[]
  /** Variant: keep every chosen file instead of only the first. */
  allowsMultiple?: boolean
  /** Called with the accepted files after each drop or selection; a new choice replaces the last. */
  onFilesChange?: (files: File[]) => void
}

/**
 * File upload area: drop files on it, paste them, or use the Browse button. It lists the chosen
 * file names and announces them. Uploading is up to the caller (`onFilesChange`).
 */
export function FileDropZone({
  label = 'Drag and drop files here',
  description,
  browseLabel = 'Browse files',
  acceptedFileTypes,
  allowsMultiple = false,
  onFilesChange,
  isDisabled,
  ...props
}: FileDropZoneProps) {
  const [files, setFiles] = useState<File[]>([])

  function choose(candidates: File[]) {
    const accepted = candidates.filter((file) => matchesAccepted(file, acceptedFileTypes))
    const next = allowsMultiple ? accepted : accepted.slice(0, 1)
    if (next.length === 0) return
    setFiles(next)
    onFilesChange?.(next)
  }

  async function handleDrop(event: DropEvent) {
    const pending: Promise<File>[] = []
    for (const item of event.items) {
      if (item.kind === 'file') pending.push(item.getFile())
    }
    choose(await Promise.all(pending))
  }

  return (
    <DropZone
      {...props}
      isDisabled={isDisabled}
      onDrop={(event) => {
        void handleDrop(event)
      }}
    >
      <span
        aria-hidden="true"
        className="flex size-10 items-center justify-center rounded-lg border border-line bg-card text-icon-subtle shadow-xs"
      >
        <Upload strokeWidth={1.5} className="size-5" />
      </span>
      <div className="min-w-0 space-y-1">
        <Text slot="label" className="block text-sm leading-5 font-medium text-fg">
          {label}
        </Text>
        {description ? <p className="text-xs leading-4 text-fg-subtle">{description}</p> : null}
      </div>
      <FileTrigger
        acceptedFileTypes={acceptedFileTypes}
        allowsMultiple={allowsMultiple}
        onSelect={(list) => choose(list ? Array.from(list) : [])}
      >
        <Button variant="secondary" size="sm" isDisabled={isDisabled}>
          {browseLabel}
        </Button>
      </FileTrigger>
      <div role="status" className="w-full min-w-0 empty:hidden">
        {files.length > 0 ? (
          <ul aria-label="Selected files" className="mx-auto flex max-w-sm flex-col gap-1.5">
            {files.map((file, index) => (
              <li
                key={`${file.name}-${index}`}
                className="flex min-w-0 items-center gap-2 rounded-lg border border-line bg-card px-3 py-2 text-start text-sm leading-5 text-fg"
              >
                <FileIcon
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className="size-4 shrink-0 text-icon-subtle"
                />
                <span className="min-w-0 flex-1 truncate">{file.name}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </DropZone>
  )
}
