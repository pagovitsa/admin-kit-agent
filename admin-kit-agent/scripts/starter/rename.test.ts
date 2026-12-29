import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { expect, test, vi } from 'vitest'

test('renaming a component preserves a saved widget key and previews the binding', () => {
  const { renameComponent } = createRequire(import.meta.url)('../scripts/rename.mjs')
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'admin-widget-')))
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  try {
    mkdirSync(join(root, 'src'))
    writeFileSync(
      join(root, 'tsconfig.json'),
      JSON.stringify({ compilerOptions: { types: [], skipLibCheck: true } }),
    )
    const file = join(root, 'src/card.ts')
    const map = join(root, 'src/widgets.ts')
    writeFileSync(file, 'export function SalesCard() { return 57 }')
    const original = [
      "import { SalesCard } from './card'",
      'export const widgets: Record<string, typeof SalesCard> = { SalesCard }',
      "export const defaults = ['SalesCard']",
    ].join('\n')
    const rename = (dry: boolean) =>
      renameComponent(root, file, 'SalesCard', 'RevenueCard', dry, writeFileSync)
    const namespace =
      "import * as cards from './card'\nexport const widgets: Record<string, typeof cards.SalesCard> = cards"
    const direct = "import * as cards from './card'\nexport const render = () => cards.SalesCard()"
    writeFileSync(map, direct)
    rename(true)
    log.mockClear()
    writeFileSync(map, namespace)
    expect(() => rename(true)).toThrow('src')
    const blocked = JSON.parse(String(log.mock.calls[0]?.[0]))
    expect(blocked.blocked).toBe(true)
    expect(blocked.risks).toEqual([
      {
        file: join('src', 'widgets.ts'),
        line: 2,
        namespace: 'cards',
        key: 'SalesCard',
      },
    ])
    expect(() => rename(false)).toThrow('No changes written')
    expect(readFileSync(file, 'utf8')).toBe('export function SalesCard() { return 57 }')
    expect(readFileSync(map, 'utf8')).toBe(namespace)
    log.mockClear()
    for (const source of [
      "export async function load(){ const widgets = await import('./card'); return widgets }",
      "export const widgets = import('./card').then(module => module)",
      "export const widgets = import('./card' as const)",
      "export const widgets = import(('./card' satisfies string))",
      "export const widgets = import((('./card' as string)!))",
      "export * as catalogue from './card'",
      "import * as cards from './card'; export {cards}",
      "import * as cards from './card'; export {cards as catalogue}",
    ]) {
      writeFileSync(map, source)
      log.mockClear()
      expect(() => rename(true)).toThrow('No changes written')
      expect(JSON.parse(String(log.mock.calls[0]?.[0])).risks[0]).toMatchObject({
        file: join('src', 'widgets.ts'),
        line: 1,
        key: 'SalesCard',
      })
      expect(() => rename(false)).toThrow('No changes written')
      expect(readFileSync(file, 'utf8')).toBe('export function SalesCard() { return 57 }')
      expect(readFileSync(map, 'utf8')).toBe(source)
    }
    log.mockClear()
    writeFileSync(map, original)
    rename(true)
    expect(readFileSync(map, 'utf8')).toBe(original)
    expect(JSON.parse(String(log.mock.calls[0]?.[0])).preservedBindings[0].after).toBe(
      'SalesCard: RevenueCard',
    )
    rename(false)
    expect(readFileSync(map, 'utf8')).toBe(
      original
        .replaceAll('SalesCard', 'RevenueCard')
        .replace('= { RevenueCard }', '= { SalesCard: RevenueCard }')
        .replace("['RevenueCard']", "['SalesCard']"),
    )
  } finally {
    log.mockRestore()
    rmSync(root, { recursive: true, force: true })
  }
}, 60000)

test('compiler checks exports and syntax in memory before a component edit', () => {
  const local = createRequire(import.meta.url)
  const { checkEdit } = local('../scripts/rename.mjs')
  const { sys } = local('typescript')
  const sensitivity = sys.useCaseSensitiveFileNames
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'admin-edit-')))
  try {
    const file = join(root, 'card.ts')
    writeFileSync(
      join(root, 'tsconfig.json'),
      JSON.stringify({ compilerOptions: { types: [], noLib: true } }),
    )
    const before = [
      'export const labels: Record<string, string> = {}, formatQty = (qty: number) => String(qty)',
      'export namespace Formatter { export type Quantity = number }',
      'export function StockCard(){return 57}',
    ].join('\n')
    writeFileSync(file, before)
    const validate = (next: string) => checkEdit(root, file, before, next)
    expect(() => validate(before.replace(', formatQty', '\nconst formatQty'))).toThrow('formatQty')
    expect(() => validate(before.replace('export namespace', 'namespace'))).toThrow('Formatter')
    expect(() => validate(before.replace('return 57', 'return ('))).toThrow('No changes written')
    for (const mode of [true, false]) {
      sys.useCaseSensitiveFileNames = mode
      validate(before.replace('return 57', 'return 59'))
    }
    expect(readFileSync(file, 'utf8')).toBe(before)
  } finally {
    sys.useCaseSensitiveFileNames = sensitivity
    rmSync(root, { recursive: true, force: true })
  }
})
