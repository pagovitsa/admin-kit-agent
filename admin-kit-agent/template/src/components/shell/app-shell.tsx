import type { ReactNode } from 'react'

import { Header } from './header'
import { ShellRoot } from './shell-root'
import { Sidebar } from './sidebar'

/**
 * Frame of every signed-in page: sidebar on the canvas, then the floating content panel with the
 * header and the only scrolling region, `<main id="main">`. Tab order: skip link, sidebar, header, main.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <ShellRoot>
      <Sidebar />
      <div className="min-w-0 flex-1 lg:p-4">
        <div className="flex h-full flex-col overflow-hidden hairline border-line-panel bg-panel lg:rounded-2xl lg:shadow-panel">
          <Header />
          <main
            id="main"
            tabIndex={-1}
            className="relative min-h-0 flex-1 scrollbar-thin overflow-y-auto outline-none"
          >
            <div className="mx-auto w-full max-w-384 pb-5">{children}</div>
          </main>
        </div>
      </div>
    </ShellRoot>
  )
}
