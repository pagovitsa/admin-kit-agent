import config from './admin.json'

export type Row = Record<string, string | number>
export interface Section {
  slug: string
  label: string
  fields: { key: string; label: string; type?: string }[]
  rows: Row[]
  endpoint?: string
  crud?: boolean
}
export const admin: {
  name: string
  locale?: string
  home: string
  theme: string
  sections: Section[]
  design?: { radius: string; density: string; font: string }
} = config

export function sectionBySlug(slug: string) {
  const item = admin.sections.find((s) => s.slug === slug)
  if (!item) throw new Error('Unregistered section: ' + slug)
  return item
}
