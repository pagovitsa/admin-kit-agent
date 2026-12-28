import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'

// Exercise the actual project config, including plugin resolution in a fresh scaffold.
const badComponent = `
import {useState} from 'react'
export function Bad({items}: any) {
  if(items) useState(0)
  return <div aria-bogus="yes"><img src="/a.png"/>{items.map(()=><span />)}</div>
}
`

function diagnostics(bin: string) {
  const dir = mkdtempSync(join(process.cwd(), 'lint-fixture-'))
  try {
    const file = join(dir, 'example.tsx')
    writeFileSync(file, badComponent)
    const result = spawnSync(process.execPath, [join('node_modules', bin), file], {
      encoding: 'utf8',
    })
    expect(result.status, result.stderr).toBe(1)
    return result.stdout + result.stderr
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

test('ESLint checks TypeScript, React Hooks and Next.js', () => {
  const output = diagnostics('eslint/bin/eslint.js')
  for (const rule of [
    '@typescript-eslint/no-explicit-any',
    'react-hooks/rules-of-hooks',
    '@next/next/no-img-element',
  ]) {
    expect(output).toContain(rule)
  }
}, 20000)

test('Oxlint detects missing keys, missing alt text and invalid ARIA attributes', () => {
  const output = diagnostics('oxlint/bin/oxlint')
  for (const rule of ['jsx-key', 'alt-text', 'aria-props']) expect(output).toContain(rule)
}, 20000)
