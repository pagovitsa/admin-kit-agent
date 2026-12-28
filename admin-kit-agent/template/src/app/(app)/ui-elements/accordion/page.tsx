import type { Metadata } from 'next'

import { DemoCard, DemoGrid } from '@/components/shell/demo-card'
import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'

export const metadata: Metadata = { title: 'Accordion' }

const shippingQuestions = [
  {
    id: 'dispatch',
    question: 'When does an order leave the warehouse?',
    answer:
      'Orders confirmed before 14:00 are packed the same working day. Anything later goes out with the first collection the next morning.',
  },
  {
    id: 'tracking',
    question: 'How do customers follow a parcel?',
    answer:
      'A tracking link is emailed as soon as the label is printed. The same link is shown on the order page under Fulfilment.',
  },
  {
    id: 'returns',
    question: 'What happens when a parcel comes back?',
    answer:
      'Returned parcels are checked in within two working days. Once the items pass inspection the refund is issued to the original payment method.',
  },
] as const

export default function AccordionPage() {
  return (
    <Page>
      <PageHeader title="Accordion">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>UI elements</Breadcrumb>
          <Breadcrumb>Accordion</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <DemoGrid>
          <DemoCard
            title="Separated"
            description="Each item is its own card. One item is open at a time."
          >
            <Accordion defaultExpandedKeys={['dispatch']}>
              {shippingQuestions.map((item) => (
                <AccordionItem key={item.id} id={item.id}>
                  <AccordionTrigger>{item.question}</AccordionTrigger>
                  <AccordionPanel>{item.answer}</AccordionPanel>
                </AccordionItem>
              ))}
            </Accordion>
          </DemoCard>

          <DemoCard title="Divided" description="One list with rules between the items.">
            <Accordion variant="divided" defaultExpandedKeys={['tracking']}>
              {shippingQuestions.map((item) => (
                <AccordionItem key={item.id} id={item.id}>
                  <AccordionTrigger>{item.question}</AccordionTrigger>
                  <AccordionPanel>{item.answer}</AccordionPanel>
                </AccordionItem>
              ))}
            </Accordion>
          </DemoCard>

          <DemoCard
            title="Several open at once"
            description="With allowsMultipleExpanded, opening one item leaves the others as they are."
          >
            <Accordion allowsMultipleExpanded defaultExpandedKeys={['dispatch', 'returns']}>
              {shippingQuestions.map((item) => (
                <AccordionItem key={item.id} id={item.id}>
                  <AccordionTrigger>{item.question}</AccordionTrigger>
                  <AccordionPanel>{item.answer}</AccordionPanel>
                </AccordionItem>
              ))}
            </Accordion>
          </DemoCard>

          <DemoCard
            title="Disabled and long content"
            description="A disabled item cannot be opened; long titles wrap."
          >
            <Accordion variant="divided">
              <AccordionItem id="archived" isDisabled>
                <AccordionTrigger>Archived policy (not available)</AccordionTrigger>
                <AccordionPanel>This policy was replaced in the last review.</AccordionPanel>
              </AccordionItem>
              <AccordionItem id="long">
                <AccordionTrigger>
                  What should the support team tell a customer whose parcel was split into several
                  shipments that arrive on different days?
                </AccordionTrigger>
                <AccordionPanel>
                  <p>
                    Every shipment has its own tracking link, and each one is listed on the order
                    page. Tell the customer how many parcels to expect and which items are in each.
                  </p>
                  <p className="mt-3">
                    If one parcel is more than three working days behind the others, open a carrier
                    enquiry from the order page so the delay is on record.
                  </p>
                </AccordionPanel>
              </AccordionItem>
              <AccordionItem id="short">
                <AccordionTrigger>Who approves refunds?</AccordionTrigger>
                <AccordionPanel>Any team lead.</AccordionPanel>
              </AccordionItem>
            </Accordion>
          </DemoCard>
        </DemoGrid>
      </PageContent>
    </Page>
  )
}
