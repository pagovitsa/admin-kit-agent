import type { Metadata } from 'next'

import { DemoCard } from '@/components/shell/demo-card'
import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'

import { ContactForm, ProfileForm, SettingsForm, SignInForm } from './_components/demo-forms'

export const metadata: Metadata = { title: 'Form layouts' }

export default function FormLayoutsPage() {
  return (
    <Page>
      <PageHeader title="Form layouts">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>Forms</Breadcrumb>
          <Breadcrumb>Form layouts</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-5">
            <DemoCard
              title="Contact form"
              description="Submit it empty: the first invalid field takes focus and each field explains what is missing."
            >
              <ContactForm />
            </DemoCard>
            <DemoCard
              title="Settings form"
              description="Switches in a divided list, saved together with two text fields."
            >
              <SettingsForm />
            </DemoCard>
          </div>
          <div className="flex min-w-0 flex-col gap-5">
            <DemoCard
              title="Sign-in form"
              description="Email and password, with single sign-on as the alternative."
            >
              <SignInForm />
            </DemoCard>
            <DemoCard
              title="Profile form"
              description="Two columns from the medium breakpoint; the text area and the actions span both."
            >
              <ProfileForm />
            </DemoCard>
          </div>
        </div>
      </PageContent>
    </Page>
  )
}
