'use client'

import { useState } from 'react'
import { AspectRatio } from '@/components/ui/aspect-ratio'
import { Attachment } from '@/components/ui/attachment'
import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'
import { CodeBlock } from '@/components/ui/code-block'
import { Combobox } from '@/components/ui/combobox'
import { ContextMenu } from '@/components/ui/context-menu'
import { DirectionProvider } from '@/components/ui/direction'
import {
  DrawerTrigger,
  Drawer,
  DrawerBody,
  DrawerTitle,
  DrawerHeader,
  DrawerClose,
} from '@/components/ui/drawer'
import { HoverCard } from '@/components/ui/hover-card'
import { Item } from '@/components/ui/item'
import { Marker } from '@/components/ui/marker'
import { Menubar } from '@/components/ui/menubar'
import { Message } from '@/components/ui/message'
import { MessageScroller } from '@/components/ui/message-scroller'
import { NativeSelect } from '@/components/ui/native-select'
import { NavigationMenu } from '@/components/ui/navigation-menu'
import { Questionnaire } from '@/components/ui/questionnaire'
import { Slider } from '@/components/ui/slider'
import { Toggle, ToggleGroup } from '@/components/ui/toggle'
import { Trace } from '@/components/ui/trace'
import { Typography } from '@/components/ui/typography'

/** Local examples only. No account or network is required. */
export function KitShowcase() {
  const [note, setNote] = useState('Ready')
  const [done, setDone] = useState(false)
  const actions = [
    { id: 'review', label: 'Request review', onSelect: () => setNote('Review requested') },
    { id: 'draft', label: 'Save draft', onSelect: () => setNote('Draft saved') },
  ]
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="min-w-0 space-y-5">
        <CardTitle>Room preferences</CardTitle>
        <Combobox
          label="Destination"
          options={[
            { id: 'ath', label: 'Athens' },
            { id: 'skg', label: 'Thessaloniki' },
            { id: 'chq', label: 'Chania' },
          ]}
        />
        <NativeSelect label="View">
          <option>Sea</option>
          <option>Garden</option>
        </NativeSelect>
        <Slider label="Nights" minValue={1} maxValue={14} defaultValue={4} />
        <Slider
          label="Budget"
          minValue={0}
          maxValue={500}
          step={10}
          defaultValue={[80, 240]}
          thumbLabels={['Minimum', 'Maximum']}
        />
        <ToggleGroup aria-label="Amenities">
          <Toggle id="gym">Gym</Toggle>
          <Toggle id="pool">Pool</Toggle>
        </ToggleGroup>
      </Card>
      <Card className="min-w-0 space-y-4">
        <CardTitle>Reservation</CardTitle>
        <Menubar
          label="Reservation menu"
          menus={[
            { label: 'File', actions },
            { label: 'Tools', actions },
          ]}
        />
        <ContextMenu label="Options" actions={actions}>
          <Typography as="code">BK-1048</Typography>
        </ContextMenu>
        <output className="block text-sm text-fg-muted">{note}</output>
        <DrawerTrigger>
          <Button>Open details</Button>
          <Drawer>
            <DrawerHeader>
              <DrawerTitle>Guest details</DrawerTitle>
              <DrawerClose />
            </DrawerHeader>
            <DrawerBody>
              <Item title="Alex Morgan" description="Double room · 2 guests" />
            </DrawerBody>
          </Drawer>
        </DrawerTrigger>
        <NavigationMenu
          label="Sections"
          items={[
            { label: 'Inbox', href: '#inbox' },
            { label: 'Feedback', href: '#feedback' },
          ]}
        />
        <DirectionProvider locale="ar">
          <Typography>تفاصيل الحجز</Typography>
        </DirectionProvider>
      </Card>
      <Card className="min-w-0 space-y-4" id="inbox">
        <CardTitle>Guest inbox</CardTitle>
        <MessageScroller label="Conversation">
          <Marker>Today</Marker>
          <Message author="Alex" footer="10:30">
            Can we arrive early?
          </Message>
          <Message author="Reception" outgoing footer="10:32">
            Yes, your room is ready.
          </Message>
        </MessageScroller>
        <Attachment name="Welcome.pdf" metadata="PDF · 120 KB" progress={80} />
        <HoverCard label="Reception">Front desk · Open all day</HoverCard>
      </Card>
      <Card id="feedback" className="min-w-0 space-y-4">
        <CardTitle>Check-in feedback</CardTitle>
        {done ? (
          <Button variant="secondary" onPress={() => setDone(false)}>
            Start again
          </Button>
        ) : (
          <Questionnaire
            questions={[
              { id: 'arrival', kind: 'single', label: 'Arrival', options: ['Early', 'On time'] },
              {
                id: 'services',
                kind: 'multiple',
                label: 'Services',
                options: ['Parking', 'Breakfast'],
              },
              { id: 'comment', kind: 'text', label: 'Comment', optional: true },
            ]}
            onComplete={() => setDone(true)}
          />
        )}
        <Trace title="Activity">
          <Typography>Guest checked in at 10:45.</Typography>
        </Trace>
        <CodeBlock language="JSON" code={'{"room": "101"}'} />
        <AspectRatio
          ratio={6}
          className="grid place-items-center rounded-lg bg-muted text-sm text-fg-muted"
        >
          6:1
        </AspectRatio>
      </Card>
    </div>
  )
}
