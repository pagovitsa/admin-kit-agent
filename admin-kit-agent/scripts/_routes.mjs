// The inventory must come from the application, independently of the test list.
import { readdirSync } from 'node:fs'
import { join } from 'node:path'

export function verifyRoutes(project, routes) {
  const pages = readdirSync(join(project, 'src/app'), { recursive: true })
    .filter((name) => /(^|[/\\])page\.(tsx|jsx|js|ts)$/.test(name))
    .map((name) => {
      const parts = name.split(/[/\\]/).slice(0, -1).filter((part) => !/^\(.+\)$/.test(part))
      if (parts.some((part) => /[\[\]]|^@/.test(part))) {
        throw Error('Provide an explicit QA mapping for the dynamic or parallel route ' + name)
      }
      return '/' + parts.join('/')
    })
  const missing = pages.filter((route) => !routes.includes(route))
  const extra = routes.filter((route) => !pages.includes(route))
  if (!pages.length || missing.length || extra.length || new Set(pages).size !== pages.length || new Set(routes).size !== routes.length) {
    throw Error('QA route mismatch: missing ' + JSON.stringify(missing) + ', extra ' + JSON.stringify(extra) + '. Check empty or duplicate routes too.')
  }
  return pages.length
}
