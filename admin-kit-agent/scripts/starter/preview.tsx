import { notFound } from 'next/navigation'

import { KitShowcase } from '@/components/examples/kit-showcase'
import { examples } from '@/config/examples'

export default function Preview() {
  if (process.env.NODE_ENV !== 'development') notFound()
  return (
    <main className="mx-auto h-full max-w-5xl space-y-8 overflow-y-auto p-4 lg:p-8">
      <h1 className="text-2xl font-semibold">Component preview</h1>
      {!examples.length && (
        <p>Run npm run admin -- component MyWidget to add your first example.</p>
      )}
      {examples.map(({ slug, Example }) => (
        <section className="space-y-3" key={slug} id={slug} data-preview={slug}>
          <h2 className="text-sm font-medium text-fg-muted">{slug}</h2>
          <Example />
        </section>
      ))}
      <section data-preview="@library.showcase" className="space-y-4">
        <h2 className="text-xl font-semibold">UI library</h2>
        <KitShowcase />
      </section>
    </main>
  )
}
