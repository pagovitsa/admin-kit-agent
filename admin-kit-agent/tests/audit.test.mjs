import test from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { SEMVER } from '../scripts/_kit.mjs'
import { verifyRoutes } from '../scripts/_routes.mjs'
import { ROUTES } from '../qa/lib/routes.mjs'

const template = fileURLToPath(new URL('../template/', import.meta.url))
test('A5 every App Router page has exactly one route in QA', () => {
  assert.equal(verifyRoutes(template, ROUTES), ROUTES.length)
})
test('A5 a shortened route list, a duplicate or a stale path cannot give green coverage', () => {
  for (const list of [['/invoice/payment'], [...ROUTES, '/'], [...ROUTES, '/not-in-app']]) {
    assert.throws(() => verifyRoutes(template, list), /QA route mismatch/)
  }
})
test('A6 rejects malformed core, prerelease and build identifiers', () => {
  for (const v of ['01.2.3','1.02.3','1.2.03','1.2.3-01','1.2.3-alpha.01','1.2.3-a..b','2.3.4+...','1.2.3-','1.2.3+build.','1.2.3\n']) assert.equal(SEMVER.test(v), false, v)
})
test('A6 accepts prerelease, build metadata and hyphens', () => {
  for (const v of ['0.0.0','0.3.1','1.2.3-0','1.2.3-alpha.2+001','2.3.4-01a.-+build.003']) assert.equal(SEMVER.test(v), true, v)
})
