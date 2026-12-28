'use client'

import type { ColumnDef } from '@tanstack/react-table'
import {
  Ellipsis,
  FileText,
  Film,
  FolderOpen,
  Image as ImageIcon,
  ListFilter,
  Music,
  Upload,
  type LucideIcon,
} from 'lucide-react'
import { createContext, use, useMemo, useState } from 'react'
import type { Key, Selection } from 'react-aria-components'
import { toast } from 'sonner'

import { Button, IconButton } from '@/components/ui/button'
import { Card, CardSection } from '@/components/ui/card'
import { DataTable } from '@/components/ui/data-table'
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { FileDropZone } from '@/components/ui/dropzone'
import { EmptyState } from '@/components/ui/empty-state'
import { Menu, MenuItem, MenuSeparator, MenuTrigger } from '@/components/ui/menu'
import { Tab, TabList, TabPanel, Tabs } from '@/components/ui/tabs'
import { SearchField } from '@/components/ui/text-field'
import { delay } from '@/lib/delay'
import { formatDate, formatFileSize, formatNumber } from '@/lib/format'

import { initialFiles, type FileKind, type StoredFile } from '../data'

type KindFilter = 'all' | FileKind
type SizeFilter = 'any' | 'small' | 'large'

const LARGE_FILE_BYTES = 10_000_000
const MAX_UPLOAD_BYTES = 500_000_000

const kindTabs: { id: KindFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'image', label: 'Image' },
  { id: 'video', label: 'Video' },
  { id: 'audio', label: 'Audio' },
  { id: 'doc', label: 'Doc' },
]

const sizeFilters: { id: SizeFilter; label: string }[] = [
  { id: 'any', label: 'Any size' },
  { id: 'small', label: `Under ${formatFileSize(LARGE_FILE_BYTES)}` },
  { id: 'large', label: `${formatFileSize(LARGE_FILE_BYTES)} and over` },
]

const kindMeta: Record<FileKind, { icon: LucideIcon; label: string; chip: string }> = {
  image: { icon: ImageIcon, label: 'Image', chip: 'bg-tone-info-bg text-tone-info-fg' },
  video: { icon: Film, label: 'Video', chip: 'bg-tone-violet-bg text-tone-violet-fg' },
  audio: { icon: Music, label: 'Audio', chip: 'bg-tone-orange-bg text-tone-orange-fg' },
  doc: { icon: FileText, label: 'Document', chip: 'bg-tone-success-bg text-tone-success-fg' },
}

function isKindFilter(key: Key): key is KindFilter {
  return kindTabs.some((tab) => tab.id === key)
}

function isSizeFilter(key: Key | undefined): key is SizeFilter {
  return sizeFilters.some((filter) => filter.id === key)
}

function kindOf(file: File): FileKind {
  if (file.type.startsWith('image/')) return 'image'
  if (file.type.startsWith('video/')) return 'video'
  if (file.type.startsWith('audio/')) return 'audio'
  return 'doc'
}

/** Lets the row menu reach the table's delete handler while the column list stays a module constant. */
const DeleteFileContext = createContext<(file: StoredFile) => void>(() => {})

function FileActions({ file }: { file: StoredFile }) {
  const onDelete = use(DeleteFileContext)
  return (
    <MenuTrigger>
      <IconButton size="xs" aria-label={`Actions for ${file.name}`}>
        <Ellipsis strokeWidth={1.5} />
      </IconButton>
      <Menu>
        <MenuItem onAction={() => toast.success(`${file.name} is being prepared for download.`)}>
          Download
        </MenuItem>
        <MenuItem onAction={() => toast.success(`Share link for ${file.name} copied.`)}>
          Copy share link
        </MenuItem>
        <MenuSeparator />
        <MenuItem tone="danger" onAction={() => onDelete(file)}>
          Delete
        </MenuItem>
      </Menu>
    </MenuTrigger>
  )
}

const columns: ColumnDef<StoredFile>[] = [
  {
    accessorKey: 'name',
    header: 'File name',
    cell: ({ row }) => {
      const meta = kindMeta[row.original.kind]
      const Icon = meta.icon
      return (
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${meta.chip}`}
          >
            <Icon strokeWidth={1.5} className="size-4" />
          </span>
          <div className="min-w-0">
            <p
              className="max-w-48 truncate font-medium text-fg sm:max-w-80"
              title={row.original.name}
            >
              {row.original.name}
            </p>
            <p className="text-xs leading-4 text-fg-subtle">{meta.label}</p>
          </div>
        </div>
      )
    },
  },
  {
    accessorKey: 'size',
    header: 'Size',
    meta: { align: 'end', cellClassName: 'whitespace-nowrap' },
    cell: ({ row }) => formatFileSize(row.original.size),
  },
  {
    accessorKey: 'uploaded',
    header: 'Uploaded',
    meta: { cellClassName: 'whitespace-nowrap text-fg-muted' },
    cell: ({ row }) => formatDate(row.original.uploaded),
  },
  {
    id: 'actions',
    header: () => <span className="sr-only">Action</span>,
    enableSorting: false,
    meta: { align: 'end', cellClassName: 'py-2' },
    cell: ({ row }) => <FileActions file={row.original} />,
  },
]

function getFileId(file: StoredFile): string {
  return file.id
}

interface UploadFormProps {
  onUpload: (files: File[]) => void
  close: () => void
}

function UploadForm({ onUpload, close }: UploadFormProps) {
  const [chosen, setChosen] = useState<File[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)

  async function handleUpload() {
    if (isUploading) return
    if (chosen.length === 0) {
      setError('Choose at least one file first.')
      return
    }
    const tooLarge = chosen.find((file) => file.size > MAX_UPLOAD_BYTES)
    if (tooLarge) {
      setError(
        `${tooLarge.name} is over ${formatFileSize(MAX_UPLOAD_BYTES)}. Remove it or choose a smaller file.`,
      )
      return
    }
    setIsUploading(true)
    await delay(900)
    onUpload(chosen)
    close()
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Upload files</DialogTitle>
        <DialogClose isDisabled={isUploading} />
      </DialogHeader>
      <DialogBody className="space-y-3">
        <FileDropZone
          label="Drag and drop files here"
          description={`Any file type, up to ${formatFileSize(MAX_UPLOAD_BYTES)} each. Sample only: files stay on your device.`}
          allowsMultiple
          isDisabled={isUploading}
          onFilesChange={(files) => {
            setChosen(files)
            setError(null)
          }}
        />
        {error ? (
          <p role="alert" className="text-xs leading-4 wrap-anywhere text-danger">
            {error}
          </p>
        ) : null}
      </DialogBody>
      <DialogFooter>
        <Button variant="secondary" slot="close" isDisabled={isUploading}>
          Cancel
        </Button>
        <Button isPending={isUploading} onPress={() => void handleUpload()}>
          {isUploading ? 'Uploading…' : 'Upload'}
        </Button>
      </DialogFooter>
    </>
  )
}

/** "Recent files": type tabs, search, a size filter, an upload dialog and a paginated, sortable table. */
export function FilesTable() {
  const [files, setFiles] = useState(initialFiles)
  const [kind, setKind] = useState<KindFilter>('all')
  const [size, setSize] = useState<SizeFilter>('any')
  const [search, setSearch] = useState('')

  const query = search.trim().toLowerCase()
  const visible = useMemo(
    () =>
      files.filter(
        (file) =>
          (kind === 'all' || file.kind === kind) &&
          (size === 'any' ||
            (size === 'large' ? file.size >= LARGE_FILE_BYTES : file.size < LARGE_FILE_BYTES)) &&
          (query === '' || file.name.toLowerCase().includes(query)),
      ),
    [files, kind, size, query],
  )
  const isFiltered = kind !== 'all' || size !== 'any' || query !== ''

  function clearFilters() {
    setKind('all')
    setSize('any')
    setSearch('')
  }

  function handleSizeChange(keys: Selection) {
    if (keys === 'all') return
    const [key] = keys
    if (isSizeFilter(key)) setSize(key)
  }

  function handleUpload(uploaded: File[]) {
    const now = new Date().toISOString()
    setFiles((current) => [
      ...uploaded.map((file, index) => ({
        id: `upload-${now}-${index}`,
        name: file.name,
        kind: kindOf(file),
        size: file.size,
        uploaded: now,
      })),
      ...current,
    ])
    toast.success(
      uploaded.length === 1
        ? `${uploaded[0]?.name ?? 'File'} added to recent files.`
        : `${formatNumber(uploaded.length)} files added to recent files.`,
    )
  }

  function handleDelete(file: StoredFile) {
    setFiles((current) => current.filter((item) => item.id !== file.id))
    toast(`${file.name} deleted.`, {
      action: {
        label: 'Undo',
        onClick: () =>
          setFiles((current) =>
            current.some((item) => item.id === file.id) ? current : [file, ...current],
          ),
      },
    })
  }

  return (
    <Card padding="none" className="min-w-0">
      <Tabs
        selectedKey={kind}
        onSelectionChange={(key) => {
          if (isKindFilter(key)) setKind(key)
        }}
        variant="segmented"
        className="gap-0"
      >
        <CardSection className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base leading-6 font-semibold tracking-[-0.2px] text-fg">
              Recent files
            </h2>
            <p className="mt-0.5 text-sm leading-5 text-fg-subtle tabular-nums" role="status">
              {formatNumber(visible.length)} of {formatNumber(files.length)} files in this view
            </p>
          </div>
          <DialogTrigger>
            <Button size="sm">
              <Upload aria-hidden="true" strokeWidth={1.5} />
              Upload file
            </Button>
            <Dialog>{({ close }) => <UploadForm onUpload={handleUpload} close={close} />}</Dialog>
          </DialogTrigger>
        </CardSection>
        <CardSection className="flex flex-wrap items-center justify-between gap-3">
          <TabList aria-label="File type">
            {kindTabs.map((tab) => (
              <Tab key={tab.id} id={tab.id}>
                {tab.label}
              </Tab>
            ))}
          </TabList>
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:flex-none">
            <SearchField
              aria-label="Search files by name"
              name="fileSearch"
              placeholder="Search files…"
              autoComplete="off"
              value={search}
              onChange={setSearch}
              className="min-w-0 flex-1 sm:w-64 sm:flex-none"
            />
            <MenuTrigger>
              <Button variant="secondary" size="lg" className="shrink-0">
                <ListFilter aria-hidden="true" strokeWidth={1.5} />
                Filter
                {size === 'any' ? null : <span className="sr-only"> (size filter on)</span>}
              </Button>
              <Menu
                aria-label="Filter by size"
                selectionMode="single"
                disallowEmptySelection
                selectedKeys={[size]}
                onSelectionChange={handleSizeChange}
              >
                {sizeFilters.map((filter) => (
                  <MenuItem key={filter.id} id={filter.id}>
                    {filter.label}
                  </MenuItem>
                ))}
              </Menu>
            </MenuTrigger>
          </div>
        </CardSection>
        <DeleteFileContext value={handleDelete}>
          {kindTabs.map((tab) => (
            <TabPanel key={tab.id} id={tab.id} className="rounded-none">
              <DataTable
                caption={`Recent files: ${tab.label}`}
                columns={columns}
                data={visible}
                getRowId={getFileId}
                pageSize={6}
                emptyState={
                  <EmptyState
                    titleAs="p"
                    icon={<FolderOpen strokeWidth={1.5} />}
                    title={isFiltered ? 'No files match this view' : 'No files yet'}
                    description={
                      isFiltered
                        ? 'Try another type, a different size or a shorter search.'
                        : 'Upload a file to see it listed here.'
                    }
                    action={
                      isFiltered ? (
                        <Button variant="secondary" size="sm" onPress={clearFilters}>
                          Clear filters
                        </Button>
                      ) : undefined
                    }
                  />
                }
              />
            </TabPanel>
          ))}
        </DeleteFileContext>
      </Tabs>
    </Card>
  )
}
