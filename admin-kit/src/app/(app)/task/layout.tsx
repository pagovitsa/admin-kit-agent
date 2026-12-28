import type { ReactNode } from 'react'

import { TaskProvider } from './_components/task-store'

/** Keeps one task store alive across the list and board views. */
export default function TaskLayout({ children }: { children: ReactNode }) {
  return <TaskProvider>{children}</TaskProvider>
}
