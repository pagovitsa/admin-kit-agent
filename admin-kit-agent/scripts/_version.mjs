// One version for the whole package. A release is refused unless every place below agrees.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { SEMVER } from './_kit.mjs'

function readJson(root, file, problems) {
  try {
    return JSON.parse(readFileSync(join(root, file), 'utf8'))
  } catch (error) {
    problems.push(`${file}: cannot be read as JSON (${error.code ?? error.message})`)
    return null
  }
}

/**
 * Compare the release version across plugin manifests, the template, the backend
 * lockfile, QA and the latest changelog entry. Small test packages can omit QA.
 */
export function checkVersions(root) {
  const problems = []
  const plugin = readJson(root, '.claude-plugin/plugin.json', problems)
  const pkg = readJson(root, 'template/package.json', problems)
  const lock = readJson(root, 'template/package-lock.json', problems)
  const backend = readJson(root, 'scripts/backend/package-lock.json', problems)

  const fields = [
    ['.claude-plugin/plugin.json version', plugin?.version],
    ['template/package.json version', pkg?.version],
    ['template/package.json adminKit.version', pkg?.adminKit?.version],
    ['template/package-lock.json version', lock?.version],
    ['template/package-lock.json packages[""].version', lock?.packages?.['']?.version],
    ['scripts/backend/package-lock.json version', backend?.version],
    ['scripts/backend/package-lock.json packages[""].version', backend?.packages?.['']?.version],
  ]

  if (existsSync(join(root, '.codex-plugin/plugin.json'))) {
    fields.push(['.codex-plugin/plugin.json version',readJson(root,'.codex-plugin/plugin.json',problems)?.version])
  }
  if (existsSync(join(root, 'qa/package.json')) || existsSync(join(root, 'qa/package-lock.json'))) {
    const qa = readJson(root, 'qa/package.json', problems)
    const qaLock = readJson(root, 'qa/package-lock.json', problems)
    fields.push(
      ['qa/package.json version', qa?.version],
      ['qa/package-lock.json version', qaLock?.version],
      ['qa/package-lock.json packages[""].version', qaLock?.packages?.['']?.version],
    )
  }

  let changelog
  try {
    changelog = readFileSync(join(root, 'CHANGELOG.md'), 'utf8').match(/^##\s+\[?v?(\d+\.\d+\.\d+[^\s\]]*)/m)?.[1]
    fields.push(['CHANGELOG.md newest heading', changelog])
  } catch (error) {
    problems.push(`CHANGELOG.md: cannot be read (${error.code ?? error.message})`)
  }

  const version = plugin?.version
  if (typeof version !== 'string' || !SEMVER.test(version)) {
    problems.push(`.claude-plugin/plugin.json version is not a semantic version: ${JSON.stringify(version)}`)
  }
  for (const [name, value] of fields.slice(1)) {
    if (value !== version) problems.push(`${name} is ${JSON.stringify(value)}, expected ${JSON.stringify(version)}`)
  }
  return { version, fields: Object.fromEntries(fields), problems }
}
