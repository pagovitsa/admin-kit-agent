'use client'

import { useSyncExternalStore } from 'react'

/** Versioned so a future change of shape cannot read stale values. */
export const SIDEBAR_STORAGE_KEY = 'admin-kit:sidebar:v1'
const COLLAPSED = 'collapsed'

/**
 * Runs before first paint (inlined by ShellRoot) so a collapsed sidebar never flashes open.
 * It only sets the data attribute that the CSS reads; React catches up after hydration.
 */
export const sidebarInitScript = `(function(){try{if(localStorage.getItem('${SIDEBAR_STORAGE_KEY}')==='${COLLAPSED}')document.currentScript.parentElement.dataset.sidebar='${COLLAPSED}'}catch(e){}})()`

const listeners = new Set<() => void>()
let cached: boolean | undefined

function read(): boolean {
  if (cached === undefined) {
    try {
      cached = localStorage.getItem(SIDEBAR_STORAGE_KEY) === COLLAPSED
    } catch {
      cached = false
    }
  }
  return cached
}

function emit() {
  for (const listener of listeners) listener()
}

function handleStorage(event: StorageEvent) {
  if (event.key !== null && event.key !== SIDEBAR_STORAGE_KEY) return
  cached = undefined
  emit()
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener('storage', handleStorage)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) window.removeEventListener('storage', handleStorage)
  }
}

function getServerSnapshot() {
  return false
}

export function setSidebarCollapsed(collapsed: boolean) {
  cached = collapsed
  try {
    localStorage.setItem(SIDEBAR_STORAGE_KEY, collapsed ? COLLAPSED : 'expanded')
  } catch {
    // Storage can be unavailable (private mode, quota); the choice then lasts for this visit only.
  }
  emit()
}

/** Whether the desktop sidebar is collapsed. Stored per browser and kept in sync across tabs. */
export function useSidebarCollapsed(): boolean {
  return useSyncExternalStore(subscribe, read, getServerSnapshot)
}
