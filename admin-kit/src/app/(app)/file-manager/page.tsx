import { Folder as FolderIcon } from 'lucide-react'
import type { Metadata } from 'next'

import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'
import { Card } from '@/components/ui/card'
import { formatFileSize, formatNumber } from '@/lib/format'

import { FilesTable } from './_components/files-table'
import { StorageOverview } from './_components/storage-overview'
import { folders } from './data'

export const metadata: Metadata = {
  title: 'File manager',
  description: 'Storage, folders and recent files.',
}

export default function FileManagerPage() {
  return (
    <Page>
      <PageHeader title="File manager">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>Pages</Breadcrumb>
          <Breadcrumb>File manager</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <StorageOverview />
          <section aria-labelledby="folders-title" className="min-w-0 xl:col-span-2">
            <h2 id="folders-title" className="sr-only">
              Folders
            </h2>
            <ul className="grid h-full grid-cols-1 gap-5 sm:grid-cols-2">
              {folders.map((folder) => (
                <li key={folder.id} className="min-w-0">
                  <Card className="flex h-full min-w-0 items-center gap-4">
                    <span
                      aria-hidden="true"
                      className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-tone-brand-bg text-tone-brand-fg"
                    >
                      <FolderIcon strokeWidth={1.5} className="size-6" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-base leading-6 font-semibold tracking-[-0.2px] text-fg">
                        {folder.name}
                      </h3>
                      <p className="text-sm leading-5 text-fg-subtle tabular-nums">
                        {formatNumber(folder.files)} files
                      </p>
                    </div>
                    <p className="shrink-0 text-sm leading-5 font-medium text-fg tabular-nums">
                      {formatFileSize(folder.size)}
                    </p>
                  </Card>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <FilesTable />
      </PageContent>
    </Page>
  )
}
