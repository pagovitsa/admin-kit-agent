import type { Metadata } from 'next'

import { DemoCard, DemoGrid, DemoLabel } from '@/components/shell/demo-card'
import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Avatar, AvatarGroup, type AvatarSize } from '@/components/ui/avatar'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'

export const metadata: Metadata = { title: 'Avatars' }

const sizes: AvatarSize[] = [24, 32, 40, 48, 56, 64]
const team = [
  'Imani Okafor',
  'Tomas Lindqvist',
  'Priya Raman',
  'Mateo Fuentes',
  'Hana Kobayashi',
  'Oluwaseun Adeyemi',
]

/**
 * An image address that always fails to decode, with no network request: the "failed image" demo
 * shows the initials fallback without a 404 in the console.
 */
const UNDECODABLE_IMAGE = 'data:image/png;base64,'

export default function AvatarsPage() {
  return (
    <Page>
      <PageHeader title="Avatars">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>UI elements</Breadcrumb>
          <Breadcrumb>Avatars</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <DemoGrid>
          <DemoCard title="Sizes" description="Six sizes from 24 to 64 pixels, circle and rounded.">
            <DemoLabel>Circle</DemoLabel>
            <div className="flex flex-wrap items-end gap-3">
              {sizes.map((size) => (
                <Avatar key={size} name="Imani Okafor" size={size} />
              ))}
            </div>
            <DemoLabel className="mt-5">Rounded</DemoLabel>
            <div className="flex flex-wrap items-end gap-3">
              {sizes.map((size) => (
                <Avatar key={size} name="Tomas Lindqvist" size={size} shape="rounded" />
              ))}
            </div>
          </DemoCard>

          <DemoCard
            title="Status"
            description="The dot has a text alternative, so colour is not the only signal."
          >
            <div className="flex flex-wrap items-center gap-5">
              <Avatar name="Priya Raman" size={48} status="online" />
              <Avatar name="Mateo Fuentes" size={48} status="away" />
              <Avatar name="Hana Kobayashi" size={48} status="busy" />
              <Avatar name="Oluwaseun Adeyemi" size={48} status="offline" />
              <Avatar name="Priya Raman" size={32} shape="rounded" status="online" />
              <Avatar name="Mateo Fuentes" size={24} status="busy" />
            </div>
          </DemoCard>

          <DemoCard
            title="Fallbacks"
            description="Without an image, or when it fails to load, the initials are shown."
          >
            <div className="flex flex-wrap items-center gap-4">
              <Avatar name="Imani Okafor" size={48} />
              <Avatar name="Zofia" size={48} />
              <Avatar name="Jean-Baptiste de la Fontaine" size={48} />
              <Avatar name="Northwind Supply Co." size={48} shape="rounded" />
              <Avatar name="Broken image example" size={48} src={UNDECODABLE_IMAGE} />
            </div>
          </DemoCard>

          <DemoCard
            title="Groups"
            description="Overlapping stacks with a +N chip for the people not shown."
          >
            <div className="space-y-5">
              <AvatarGroup aria-label="Design team" size={32}>
                {team.slice(0, 4).map((name) => (
                  <Avatar key={name} name={name} />
                ))}
              </AvatarGroup>
              <AvatarGroup aria-label="Support team" size={40} max={3}>
                {team.map((name) => (
                  <Avatar key={name} name={name} />
                ))}
              </AvatarGroup>
              <AvatarGroup
                aria-label="Workspace members"
                size={48}
                shape="rounded"
                max={4}
                total={128}
              >
                {team.map((name) => (
                  <Avatar key={name} name={name} />
                ))}
              </AvatarGroup>
            </div>
          </DemoCard>

          <DemoCard
            title="With text"
            description="The usual entity cell: avatar, name and a caption. Long names truncate."
            className="md:col-span-2"
          >
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { name: 'Imani Okafor', role: 'Operations lead' },
                { name: 'Tomas Lindqvist', role: 'Finance analyst' },
                {
                  name: 'Maximiliana Wolfeschlegelsteinhausen-Bergerdorff',
                  role: 'Regional account director, Northern Europe',
                },
              ].map((person) => (
                <li key={person.name} className="flex min-w-0 items-center gap-3">
                  <Avatar name={person.name} size={40} />
                  <div className="min-w-0">
                    <p className="truncate text-sm leading-5 font-medium text-fg">{person.name}</p>
                    <p className="truncate text-xs leading-4 text-fg-subtle">{person.role}</p>
                  </div>
                </li>
              ))}
            </ul>
          </DemoCard>
        </DemoGrid>
      </PageContent>
    </Page>
  )
}
