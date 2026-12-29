import { lstatSync, readFileSync, writeFileSync, renameSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'

export const colors = {
  indigo: '#5750f1',
  teal: '#087567',
  berry: '#a32061',
  ocean: '#075e9b',
}

// Each default asset can be replaced independently. Compare bytes, not a filename or marker.
export function updateIcons(root, theme) {
  const asset = (name) => readFileSync(join(root, 'scripts/icons', name))
  const svg = asset('indigo.svg').toString()
  const original = []
  function publish(path, bytes) {
    const temp = path + '.' + randomUUID()
    try {
      writeFileSync(temp, bytes, { flag: 'wx' })
      renameSync(temp, path)
    } finally {
      rmSync(temp, { force: true })
    }
  }
  const rollback = () => {
    for (const [path, bytes] of original.reverse()) publish(path, bytes)
  }
  try {
    for (const [file, defaults] of [
      ['icon.svg', (key) => Buffer.from(svg.replaceAll(colors.indigo, colors[key]))],
      ['favicon.ico', (key) => asset(key + '.ico')],
    ]) {
      const path = join(root, 'src/app', file)
      if (!lstatSync(path, { throwIfNoEntry: false })?.isFile()) continue
      const bytes = readFileSync(path)
      const next = defaults(theme)
      if (bytes.equals(next) || !Object.keys(colors).some((key) => bytes.equals(defaults(key))))
        continue
      publish(path, next)
      original.push([path, bytes])
    }
    return rollback
  } catch (error) {
    rollback()
    throw error
  }
}
