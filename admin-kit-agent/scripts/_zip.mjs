// Builds and verifies the release archive.
// The archive is assembled from a private copy of the selected files, written under a temporary
// name, read back and compared entry by entry with what was selected, and only then renamed into
// place. A failure at any step leaves an archive that already exists exactly as it was.
import { spawnSync } from 'node:child_process'
import { linkSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { inflateRawSync } from 'node:zlib'
import { copyFile, packageFiles, sha256 } from './_files.mjs'

export const ARCHIVE_FOLDER = 'admin-kit-agent' // top-level folder inside the archive

const CRC_TABLE = Array.from({ length: 256 }, (_, index) => {
  let value = index
  for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
  return value >>> 0
})
export function crc32(buffer) {
  let crc = 0xffffffff
  for (const byte of buffer) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

/** Reads a ZIP file with Node alone: every entry's name, kind and uncompressed bytes, CRC-checked. */
export function readArchive(path) {
  const zip = readFileSync(path)
  let end = -1
  for (let offset = zip.length - 22; offset >= Math.max(0, zip.length - 22 - 0xffff); offset -= 1) {
    if (zip.readUInt32LE(offset) === 0x06054b50) {
      end = offset
      break
    }
  }
  if (end < 0) throw new Error('not a ZIP archive: no end-of-central-directory record')
  const count = zip.readUInt16LE(end + 10)
  if (count === 0xffff) throw new Error('ZIP64 archives are not supported')
  let offset = zip.readUInt32LE(end + 16)
  const entries = []
  for (let index = 0; index < count; index += 1) {
    if (zip.readUInt32LE(offset) !== 0x02014b50) throw new Error(`broken central directory at entry ${index + 1}`)
    const madeBy = zip.readUInt16LE(offset + 4)
    const method = zip.readUInt16LE(offset + 10)
    const crc = zip.readUInt32LE(offset + 16)
    const compressedSize = zip.readUInt32LE(offset + 20)
    const size = zip.readUInt32LE(offset + 24)
    const nameLength = zip.readUInt16LE(offset + 28)
    const extraLength = zip.readUInt16LE(offset + 30)
    const commentLength = zip.readUInt16LE(offset + 32)
    const attributes = zip.readUInt32LE(offset + 38)
    const local = zip.readUInt32LE(offset + 42)
    const name = zip.toString('utf8', offset + 46, offset + 46 + nameLength)
    offset += 46 + nameLength + extraLength + commentLength

    const unixMode = madeBy >>> 8 === 3 ? attributes >>> 16 : 0
    const type = unixMode & 0o170000
    const kind = name.endsWith('/') || type === 0o040000 ? 'folder' : type === 0o120000 ? 'link' : type === 0 || type === 0o100000 ? 'file' : 'special'

    if (zip.readUInt32LE(local) !== 0x04034b50) throw new Error(`broken local header for ${name}`)
    const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28)
    const raw = zip.subarray(start, start + compressedSize)
    let data
    if (method === 0) data = raw
    else if (method === 8) data = inflateRawSync(raw)
    else throw new Error(`unsupported compression method ${method} for ${name}`)
    if (data.length !== size) throw new Error(`size mismatch for ${name}`)
    if (crc32(data) !== crc) throw new Error(`CRC mismatch for ${name}`)
    entries.push({ name, kind, mode: unixMode & 0o777, data })
  }
  return entries
}

/** Throws unless the archive holds exactly the expected regular files (name → SHA-256), all intact. */
export function verifyArchive(path, expected) {
  const entries = readArchive(path)
  const seen = new Set()
  for (const entry of entries) {
    if (entry.kind !== 'file') throw new Error(`archive contains a ${entry.kind}: ${entry.name}`)
    if (seen.has(entry.name)) throw new Error(`archive contains ${entry.name} twice`)
    seen.add(entry.name)
    if (!expected.has(entry.name)) throw new Error(`archive contains a file that was not selected: ${entry.name}`)
    if (sha256(entry.data) !== expected.get(entry.name)) throw new Error(`archive content differs from the selected file: ${entry.name}`)
  }
  for (const name of expected.keys()) if (!seen.has(name)) throw new Error(`archive lacks a selected file: ${name}`)
  return entries.length
}

export function archivePath(outDir, version) {
  return join(outDir, `${ARCHIVE_FOLDER}-${version}.zip`)
}

export function archiveExists(path) {
  try {
    lstatSync(path)
    return true
  } catch {
    return false
  }
}

export const EXISTS_MESSAGE = (path) => `${path} already exists. A released archive is not overwritten; change the version, or pass --replace to rebuild this one.`

/**
 * Builds <outDir>/admin-kit-agent-<version>.zip and its .sha256 file from the package at `root`.
 * An archive of this version that already exists is replaced only with `replace: true`; without it
 * the build is refused, so a published archive cannot be overwritten by accident.
 * Returns `{ archive, checksumFile, sha256, files, bytes, notDistributed, replaced }`.
 */
export function buildArchive({ root, outDir, version, replace = false }) {
  const { files, notDistributed } = packageFiles(root) // throws on links, special files, missing parts
  const probe = spawnSync('zip', ['-v'], { stdio: 'ignore' })
  if (probe.error) throw new Error(`the system "zip" command is required to build the archive and could not be run (${probe.error.code ?? probe.error.message})`)

  const name = `${ARCHIVE_FOLDER}-${version}.zip`
  const archive = archivePath(outDir, version)
  if (!replace && archiveExists(archive)) throw new Error(EXISTS_MESSAGE(archive))
  // A directory or special file in place of the sidecar would cause publication to
  // fail after the previous archive had already been replaced.
  for (const path of [archive, archive + '.sha256']) {
    const target = lstatSync(path, { throwIfNoEntry: false })
    if (target && !target.isFile()) throw new Error('Invalid release destination: ' + path)
  }
  mkdirSync(outDir, { recursive: true })
  // The work folder sits next to the final archive, so the last step is a rename on one disk.
  const work = mkdtempSync(join(outDir, `.${ARCHIVE_FOLDER}-release-`))
  const removeWork = () => rmSync(work, { recursive: true, force: true })
  const onSignal = (signal) => {
    removeWork()
    process.kill(process.pid, signal)
  }
  const signals = ['SIGINT', 'SIGTERM', 'SIGHUP']
  for (const signal of signals) process.once(signal, onSignal)
  try {
    const expected = new Map()
    for (const file of files) {
      const entry = `${ARCHIVE_FOLDER}/${file}`
      expected.set(entry, copyFile(join(root, file), join(work, entry), { keepTimes: true }))
    }
    const temp = join(work, 'archive.zip')
    const zip = spawnSync('zip', ['-q', '-X', '-D', temp, '-@'], { cwd: work, input: `${[...expected.keys()].join('\n')}\n`, encoding: 'utf8' })
    if (zip.error || zip.status !== 0) {
      throw new Error(`zip failed (${zip.error?.message ?? `exit status ${zip.status}`})${zip.stderr ? `: ${zip.stderr.trim()}` : ''}`)
    }
    try {
      verifyArchive(temp, expected)
    } catch (error) {
      throw new Error(`the archive failed its integrity check: ${error.message}`)
    }
    const bytes = readFileSync(temp)
    const digest = sha256(bytes)
    const checksumTemp = join(work, 'checksum')
    writeFileSync(checksumTemp, `${digest}  ${name}\n`)
    const replaced = archiveExists(archive)
    const previous = join(work, 'previous.zip')
    if (replace && replaced) linkSync(archive, previous)
    if (replace) renameSync(temp, archive)
    else {
      // A hard link fails if the name was taken meanwhile: the new archive never overwrites one.
      try {
        linkSync(temp, archive)
      } catch (error) {
        throw new Error(error.code === 'EEXIST' ? EXISTS_MESSAGE(archive) : `could not put the archive in place: ${error.message}`)
      }
    }
    try {
      renameSync(checksumTemp, `${archive}.sha256`)
    } catch (error) {
      if (replace && replaced) renameSync(previous, archive)
      else rmSync(archive)
      throw error
    }
    return { archive, checksumFile: `${archive}.sha256`, sha256: digest, files: files.length, bytes: bytes.length, notDistributed, replaced }
  } finally {
    for (const signal of signals) process.removeListener(signal, onSignal)
    removeWork()
  }
}
