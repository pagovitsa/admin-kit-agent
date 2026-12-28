import { readdirSync, readFileSync } from 'node:fs'

import { expect, test } from 'vitest'

import { flattenNavigation, unlistedRoutes } from '@/config/navigation'

test('every page is either navigable or deliberately unlisted, exactly once', () => {
  const routes = readdirSync('src/app', { recursive: true })
    .map(String)
    .filter((name) => name.endsWith('page.tsx'))
    .map(
      (name) =>
        '/' +
        name
          .split(/[\\/]/)
          .slice(0, -1)
          .filter((part) => !part.startsWith('('))
          .join('/'),
    )
  const registered = [...flattenNavigation().map(({ href }) => href), ...unlistedRoutes]
  expect(registered.sort()).toEqual(routes.sort())
})

test('browser theme colours and the SVG mark mirror the design tokens', () => {
  const read = (file: string) => readFileSync('src/app/' + file, 'utf8')
  const css = read('globals.css')
  const colors = [...css.matchAll(/--canvas:\s*(#[\da-f]+)/gi)].map((match) => match[1])
  expect(colors).toHaveLength(2)
  expect(read('layout.tsx')).toContain("light: '" + colors[0] + "', dark: '" + colors[1] + "'")
  for (const name of ['brand-500', 'on-brand']) {
    const color = css.match(new RegExp('--' + name + ':\\s*(#[\\da-f]+)', 'i'))?.[1]
    expect(read('icon.svg')).toContain('fill="' + color + '"')
  }
})
