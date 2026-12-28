#!/usr/bin/env node
// Verifies the package and, only if everything passes, builds the release archive.
// Usage: node scripts/release.mjs [--source <project-folder>] [--allow-missing-source] [--out-dir <folder>] [--replace]
//   --source                 the working project (default: ../admin-kit next to the plugin)
//   --allow-missing-source   release without comparing template/ with a working project
//   --out-dir                where the archive goes (default: the folder that holds the plugin)
//   --replace                rebuild an archive of this version that already exists (default: refuse)
// Result: <out-dir>/admin-kit-agent-<version>.zip and the same name with .sha256 (shasum -a 256 -c format).
// Exit 0: archive built and verified. Exit 1: refused or failed; an archive that already exists is
// neither deleted nor changed. Even with --replace the old archive stays until the new one has
// passed its integrity check, and is then swapped by one rename.
// Needs the system "zip" command to write the archive; reading it back and checking it uses Node alone.
import { spawnSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkVersions } from './_version.mjs'
import { EXISTS_MESSAGE, archiveExists, archivePath, buildArchive } from './_zip.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const options = { source: null, allowMissingSource: false, outDir: dirname(root), replace: false }
for (let index = 0; index < args.length; index += 1) {
  const arg = args[index]
  if (arg === '--allow-missing-source') options.allowMissingSource = true
  else if (arg === '--replace') options.replace = true
  else if (arg === '--source' && args[index + 1]) options.source = resolve(args[(index += 1)])
  else if (arg === '--out-dir' && args[index + 1]) options.outDir = resolve(args[(index += 1)])
  else {
    console.error(`Unknown or incomplete option: ${arg}\nUsage: node scripts/release.mjs [--source <project-folder>] [--allow-missing-source] [--out-dir <folder>] [--replace]`)
    process.exit(1)
  }
}
const refuse = (message) => {
  console.error(`\nRelease refused: ${message}\nNo archive was built; an existing archive is untouched.`)
  process.exit(1)
}

// Asked first, before minutes of verification: is there already an archive of this version?
const early = checkVersions(root)
if (early.problems.length === 0 && !options.replace && archiveExists(archivePath(options.outDir, early.version))) {
  refuse(EXISTS_MESSAGE(archivePath(options.outDir, early.version)))
}

const env = { ...process.env }
delete env.NODE_TEST_CONTEXT
const verifyArgs = ['--strict', ...(options.allowMissingSource ? [] : ['--require-source']), ...(options.source ? ['--source', options.source] : [])]
const verify = spawnSync(process.execPath, [join(root, 'scripts/verify.mjs'), ...verifyArgs], { stdio: 'inherit', env })
if (verify.status !== 0) refuse('the verification did not pass.')

// Checked again here, so the archive can never be named after a version the package does not agree on.
const versions = checkVersions(root)
if (versions.problems.length > 0) refuse(`version mismatch: ${versions.problems.join('; ')}`)

try {
  const result = buildArchive({ root, outDir: options.outDir, version: versions.version, replace: options.replace })
  console.log(`\n${result.archive}`)
  console.log(`  version ${versions.version}, ${result.files} files, ${result.bytes} bytes${result.replaced ? ', replaced the earlier archive of this version' : ''}`)
  console.log(`  integrity: every entry read back, CRC and content equal to the selected files`)
  console.log(`  SHA-256 ${result.sha256}`)
  console.log(`  checksum file ${result.checksumFile}`)
  if (result.notDistributed.length > 0) console.log(`  not in the archive (not on the allow-list): ${result.notDistributed.join(', ')}`)
} catch (error) {
  refuse(error.message)
}
