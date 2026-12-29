// Maintainers only. Run after changing the template mark or palette.
// The reference app's Next installation supplies sharp. Generated apps need no image tool.
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync } from 'node:fs'
import { colors } from './starter/branding.mjs'
const sharp = createRequire(new URL('../../admin-kit/package.json', import.meta.url))('sharp')
const source = readFileSync(new URL('../template/src/app/icon.svg', import.meta.url), 'utf8')
for (const [key, color] of Object.entries(colors)) {
  if (key === 'indigo') continue
  const svg = Buffer.from(source.replaceAll(colors.indigo, color))
  const sizes = [16, 32, 48]
  const header = Buffer.alloc(6 + 16 * sizes.length)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(sizes.length, 4)
  const parts = [header]
  let offset = header.length
  for (const [i, size] of sizes.entries()) {
    const data = await sharp(svg, { density: 288 })
      .resize(size, size)
      .ensureAlpha()
      .png()
      .toBuffer()
    const pos = 6 + i * 16
    header[pos] = header[pos + 1] = size
    header.writeUInt16LE(1, pos + 4)
    header.writeUInt16LE(32, pos + 6)
    header.writeUInt32LE(data.length, pos + 8)
    header.writeUInt32LE(offset, pos + 12)
    parts.push(data)
    offset += data.length
  }
  writeFileSync(new URL('./starter/icons/' + key + '.ico', import.meta.url), Buffer.concat(parts))
}
