'use client'

import { SunMoon } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useSyncExternalStore } from 'react'

import { IconButton } from '@/components/ui/button'

import { headerControlStyles } from './header-control'

function subscribe() {
  return () => {}
}

/**
 * Switches between the light and dark theme. The label names the action; until the stored theme
 * is known (server render and hydration) it stays neutral, so the markup never mismatches.
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
  const isDark = resolvedTheme === 'dark'
  const label = !hydrated
    ? 'Switch theme'
    : isDark
      ? 'Switch to light theme'
      : 'Switch to dark theme'

  return (
    <IconButton
      aria-label={label}
      variant="secondary"
      size="lg"
      onPress={() => setTheme(isDark ? 'light' : 'dark')}
      className={headerControlStyles}
    >
      <SunMoon strokeWidth={1.5} />
    </IconButton>
  )
}
