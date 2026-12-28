import { ArrowLeft, ScrollText } from 'lucide-react'
import type { Metadata } from 'next'

import { Page, PageContent } from '@/components/shell/page-header'
import { ButtonLink } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatDate, formatNumber } from '@/lib/format'

import { TERMS_UPDATED_AT, termsSections, type TermsSection } from './content'

export const metadata: Metadata = {
  title: 'Terms and conditions',
  description: 'The rules for using the service: accounts, billing, your data and liability.',
}

const linkStyles =
  'rounded-sm text-fg-muted underline-offset-4 ring-brand/20 outline-none transition-[color,box-shadow] duration-150 hover:text-fg hover:underline focus-visible:ring-4'

function TermsArticleSection({ section, number }: { section: TermsSection; number: number }) {
  return (
    <section aria-labelledby={section.id} className="mt-10">
      <h2
        id={section.id}
        className="scroll-mt-24 text-xl leading-7 font-semibold text-balance text-fg"
      >
        <span className="tabular-nums">{formatNumber(number)}.</span> {section.title}
      </h2>
      {section.paragraphs.map((paragraph) => (
        <p key={paragraph} className="mt-3">
          {paragraph}
        </p>
      ))}
      {section.points ? (
        <ul className="mt-3 list-disc space-y-1.5 ps-5 marker:text-fg-disabled">
          {section.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      ) : null}
      {section.subsections?.map((subsection) => (
        <div key={subsection.title} className="mt-6">
          <h3 className="text-base leading-6 font-semibold text-fg">{subsection.title}</h3>
          {subsection.paragraphs.map((paragraph) => (
            <p key={paragraph} className="mt-2">
              {paragraph}
            </p>
          ))}
        </div>
      ))}
    </section>
  )
}

export default function TermsAndConditionsPage() {
  return (
    <Page>
      <PageContent>
        <Card className="px-5 py-10 sm:px-8 sm:py-14">
          <article className="mx-auto max-w-[68ch] text-base leading-7 text-pretty wrap-anywhere text-fg-muted">
            <header>
              <span
                aria-hidden="true"
                className="flex size-12 items-center justify-center rounded-xl bg-tone-brand-bg text-tone-brand-fg"
              >
                <ScrollText className="size-6" strokeWidth={1.5} />
              </span>
              <h1 className="mt-6 text-3xl leading-9 font-semibold text-balance text-fg">
                Terms and conditions
              </h1>
              <p className="mt-2 text-sm leading-5 text-fg-subtle">
                Last updated{' '}
                <time dateTime={TERMS_UPDATED_AT}>
                  {formatDate(TERMS_UPDATED_AT, { dateStyle: 'long' })}
                </time>
              </p>
              <p className="mt-6">
                Please read these terms before you use the service. They explain what you can expect
                from us, what we expect from you, and what happens if something goes wrong.
              </p>
            </header>

            <nav
              aria-labelledby="terms-contents"
              className="mt-8 rounded-xl border border-line bg-subtle p-5"
            >
              <h2 id="terms-contents" className="text-sm leading-5 font-semibold text-fg">
                On this page
              </h2>
              <ol className="mt-3 grid list-inside list-decimal gap-x-6 gap-y-1.5 text-sm leading-5 marker:text-fg-subtle sm:grid-cols-2">
                {termsSections.map((section) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`} className={linkStyles}>
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            {termsSections.map((section, index) => (
              <TermsArticleSection key={section.id} section={section} number={index + 1} />
            ))}

            <footer className="mt-12 border-t border-line pt-6">
              <ButtonLink href="/" variant="secondary" size="lg">
                <ArrowLeft aria-hidden="true" strokeWidth={1.5} />
                Back to dashboard
              </ButtonLink>
            </footer>
          </article>
        </Card>
      </PageContent>
    </Page>
  )
}
