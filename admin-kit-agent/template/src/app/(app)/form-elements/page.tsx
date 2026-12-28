import { AtSign, Link2, Mail, Phone, Search } from 'lucide-react'
import type { Metadata } from 'next'

import { DemoCard } from '@/components/shell/demo-card'
import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'
import { Checkbox, CheckboxGroup } from '@/components/ui/checkbox'
import { FileDropZone } from '@/components/ui/dropzone'
import { Description, FieldError, Label } from '@/components/ui/field'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupKbd,
  PasswordField,
} from '@/components/ui/input-group'
import { NumberField } from '@/components/ui/number-field'
import { OtpInput } from '@/components/ui/otp-input'
import { Radio, RadioGroup } from '@/components/ui/radio-group'
import { Select, SelectItem, SelectSection } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { SearchField, TextAreaField, TextField } from '@/components/ui/text-field'

import {
  CalendarDemos,
  DateFieldDemos,
  DatePickerDemos,
  TimeFieldDemos,
} from './_components/date-demos'

export const metadata: Metadata = { title: 'Form elements' }

const icon = { 'aria-hidden': true, strokeWidth: 1.5 } as const

export default function FormElementsPage() {
  return (
    <Page>
      <PageHeader title="Form elements">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>Forms</Breadcrumb>
          <Breadcrumb>Form elements</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-5">
            <DemoCard
              title="Text field"
              description="Default, with help text, required, read-only, disabled and invalid."
            >
              <div className="space-y-5">
                <TextField
                  label="Company name"
                  name="company"
                  autoComplete="off"
                  placeholder="Northwind Supply…"
                />
                <TextField
                  label="Work email"
                  name="email"
                  type="email"
                  autoComplete="off"
                  spellCheck="false"
                  placeholder="name@company.test"
                  description="Order confirmations are sent here."
                  isRequired
                />
                <TextField label="Account number" defaultValue="AC-204-881" isReadOnly />
                <TextField label="Region" defaultValue="Northern Europe" isDisabled />
                <TextField
                  label="Tax number"
                  defaultValue="NL00"
                  isInvalid
                  errorMessage="Enter the full number, including the country prefix."
                />
              </div>
            </DemoCard>

            <DemoCard
              title="Text area"
              description="Grows with its content from a 96-pixel minimum."
            >
              <div className="space-y-5">
                <TextAreaField
                  label="Delivery instructions"
                  name="instructions"
                  placeholder="Gate code, opening hours…"
                  description="Printed on the packing slip."
                />
                <TextAreaField
                  label="Internal note"
                  rows={5}
                  defaultValue="Customer asked for delivery before noon. The loading dock is at the back of the building, second gate on the left; ring the bell marked Goods In."
                />
                <TextAreaField
                  label="Reason for return"
                  isInvalid
                  errorMessage="Tell us why the item is coming back."
                />
                <TextAreaField
                  label="Archived note"
                  defaultValue="This note can no longer be edited."
                  isDisabled
                />
              </div>
            </DemoCard>

            <DemoCard
              title="Search field"
              description="Leading icon and a clear button; Escape also clears."
            >
              <div className="space-y-5">
                <SearchField
                  aria-label="Search orders"
                  name="orderSearch"
                  placeholder="Search orders…"
                />
                <SearchField label="Find a customer" defaultValue="Lindqvist" />
                <SearchField label="Search the archive" placeholder="Not available…" isDisabled />
              </div>
            </DemoCard>

            <DemoCard
              title="Input group"
              description="Icons, text addons, buttons and keyboard hints around an input."
            >
              <div className="space-y-5">
                <TextField name="contactEmail" type="email" autoComplete="off" spellCheck="false">
                  <Label>Contact email</Label>
                  <InputGroup>
                    <InputGroupAddon>
                      <Mail {...icon} />
                    </InputGroupAddon>
                    <InputGroupInput placeholder="name@company.test" />
                  </InputGroup>
                </TextField>
                <TextField name="website" type="url" autoComplete="off">
                  <Label>Website</Label>
                  <InputGroup>
                    <InputGroupAddon variant="filled">https://</InputGroupAddon>
                    <InputGroupInput placeholder="company.test" />
                  </InputGroup>
                  <Description>Shown on invoices.</Description>
                </TextField>
                <TextField name="handle" autoComplete="off" spellCheck="false">
                  <Label>Workspace address</Label>
                  <InputGroup>
                    <InputGroupAddon>
                      <AtSign {...icon} />
                    </InputGroupAddon>
                    <InputGroupInput placeholder="northwind" />
                    <InputGroupAddon variant="filled" align="end">
                      .adminkit.test
                    </InputGroupAddon>
                  </InputGroup>
                </TextField>
                <TextField defaultValue="https://adminkit.test/i/8f2k-q7" isReadOnly>
                  <Label>Invite link</Label>
                  <InputGroup>
                    <InputGroupAddon>
                      <Link2 {...icon} />
                    </InputGroupAddon>
                    <InputGroupInput />
                    <InputGroupButton>Copy</InputGroupButton>
                  </InputGroup>
                </TextField>
                <TextField autoComplete="off">
                  <Label>Quick find</Label>
                  <InputGroup>
                    <InputGroupAddon>
                      <Search {...icon} />
                    </InputGroupAddon>
                    <InputGroupInput placeholder="Jump to a page…" />
                    <InputGroupKbd>⌘K</InputGroupKbd>
                  </InputGroup>
                </TextField>
                <TextField type="tel" defaultValue="12" isInvalid>
                  <Label>Phone</Label>
                  <InputGroup>
                    <InputGroupAddon>
                      <Phone {...icon} />
                    </InputGroupAddon>
                    <InputGroupInput />
                  </InputGroup>
                  <FieldError>Enter a phone number with at least seven digits.</FieldError>
                </TextField>
                <TextField defaultValue="Locked value" isDisabled>
                  <Label>Disabled group</Label>
                  <InputGroup>
                    <InputGroupAddon variant="filled">ID</InputGroupAddon>
                    <InputGroupInput />
                  </InputGroup>
                </TextField>
              </div>
            </DemoCard>

            <DemoCard title="Password field" description="A toggle shows or hides what was typed.">
              <div className="space-y-5">
                <PasswordField
                  label="New password"
                  name="newPassword"
                  autoComplete="new-password"
                  description="At least 12 characters."
                  minLength={12}
                />
                <PasswordField
                  label="Current password"
                  autoComplete="off"
                  isInvalid
                  errorMessage="That password is not correct."
                />
                <PasswordField label="Recovery password" autoComplete="off" isDisabled />
              </div>
            </DemoCard>

            <DemoCard
              title="Number field"
              description="Stepper buttons, arrow keys and locale-aware formatting."
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <NumberField
                  label="Quantity"
                  name="quantity"
                  defaultValue={4}
                  minValue={0}
                  maxValue={99}
                />
                <NumberField
                  label="Unit price"
                  name="unitPrice"
                  defaultValue={129.5}
                  minValue={0}
                  formatOptions={{ style: 'currency', currency: 'EUR' }}
                />
                <NumberField
                  label="Discount"
                  defaultValue={0.15}
                  minValue={0}
                  maxValue={1}
                  step={0.05}
                  formatOptions={{ style: 'percent' }}
                />
                <NumberField
                  label="Parcel weight"
                  defaultValue={2.4}
                  minValue={0}
                  step={0.1}
                  formatOptions={{ style: 'unit', unit: 'kilogram' }}
                />
                <NumberField label="Reserved stock" defaultValue={12} isDisabled />
                <NumberField
                  label="Pallets"
                  defaultValue={0}
                  isInvalid
                  errorMessage="Order at least one pallet."
                />
              </div>
            </DemoCard>

            <DemoCard
              title="One-time code"
              description="Typing fills the next cell; pasting a full code fills them all."
            >
              <div className="space-y-5">
                <OtpInput
                  label="Verification code"
                  name="code"
                  description="Sent to the phone ending in 42."
                />
                <OtpInput label="Four-digit PIN" length={4} defaultValue="27" />
                <OtpInput
                  label="Backup code"
                  defaultValue="481520"
                  isInvalid
                  errorMessage="That code has expired. Request a new one."
                />
                <OtpInput label="Code (not available)" isDisabled />
              </div>
            </DemoCard>
          </div>

          <div className="flex min-w-0 flex-col gap-5">
            <DemoCard
              title="Select"
              description="Plain, with sections, small, disabled and invalid."
            >
              <div className="space-y-5">
                <Select label="Country" name="country" placeholder="Choose a country">
                  <SelectItem id="nl">Netherlands</SelectItem>
                  <SelectItem id="se">Sweden</SelectItem>
                  <SelectItem id="jp">Japan</SelectItem>
                  <SelectItem id="ng">Nigeria</SelectItem>
                  <SelectItem id="cl">Chile</SelectItem>
                </Select>
                <Select
                  label="Carrier"
                  name="carrier"
                  defaultValue="road-express"
                  description="Rates are refreshed every night."
                >
                  <SelectSection title="Road">
                    <SelectItem id="road-standard">Road, standard</SelectItem>
                    <SelectItem id="road-express">Road, express</SelectItem>
                  </SelectSection>
                  <SelectSection title="Air">
                    <SelectItem id="air-economy">Air, economy</SelectItem>
                    <SelectItem id="air-priority">Air, priority</SelectItem>
                  </SelectSection>
                  <SelectSection title="Sea">
                    <SelectItem id="sea-container">Sea, full container</SelectItem>
                    <SelectItem id="sea-shared" isDisabled>
                      Sea, shared container (no capacity)
                    </SelectItem>
                  </SelectSection>
                </Select>
                <Select aria-label="Rows per page" size="sm" defaultValue="25" className="w-40">
                  <SelectItem id="10">10 rows</SelectItem>
                  <SelectItem id="25">25 rows</SelectItem>
                  <SelectItem id="50">50 rows</SelectItem>
                </Select>
                <Select label="Currency" defaultValue="eur" isDisabled>
                  <SelectItem id="eur">Euro</SelectItem>
                  <SelectItem id="sek">Swedish krona</SelectItem>
                </Select>
                <Select
                  label="Payment terms"
                  placeholder="Choose the terms"
                  isInvalid
                  errorMessage="Choose the payment terms before you send the quote."
                >
                  <SelectItem id="receipt">On receipt</SelectItem>
                  <SelectItem id="net14">14 days</SelectItem>
                  <SelectItem id="net30">30 days</SelectItem>
                </Select>
                <Select label="Warehouse" defaultValue="long" className="max-w-64">
                  <SelectItem id="long">
                    Rotterdam central distribution centre, building C, dock 14
                  </SelectItem>
                  <SelectItem id="short">Malmö depot</SelectItem>
                </Select>
              </div>
            </DemoCard>

            <DemoCard title="Checkbox" description="Label and box share one hit target.">
              <div className="space-y-5">
                <div className="flex flex-col gap-3">
                  <Checkbox name="terms">I have read the workspace terms</Checkbox>
                  <Checkbox defaultSelected description="One email on Monday morning.">
                    Send me the weekly summary
                  </Checkbox>
                  <Checkbox isIndeterminate>Select all regions (some selected)</Checkbox>
                  <Checkbox size="sm" defaultSelected>
                    Small checkbox
                  </Checkbox>
                  <Checkbox isDisabled>Disabled</Checkbox>
                  <Checkbox isDisabled defaultSelected>
                    Disabled, selected
                  </Checkbox>
                  <Checkbox
                    isInvalid
                    errorMessage="Confirm that the address is correct to continue."
                  >
                    The delivery address is correct
                  </Checkbox>
                </div>
                <CheckboxGroup
                  label="Notify me about"
                  name="notifications"
                  description="Choose as many as you like."
                  defaultValue={['orders', 'returns']}
                >
                  <Checkbox value="orders">New orders</Checkbox>
                  <Checkbox value="returns">Returns</Checkbox>
                  <Checkbox value="stock">Low stock</Checkbox>
                  <Checkbox value="payouts" isDisabled>
                    Payouts (finance role only)
                  </Checkbox>
                </CheckboxGroup>
                <CheckboxGroup
                  label="Channels"
                  isInvalid
                  errorMessage="Choose at least one channel."
                >
                  <Checkbox value="email">Email</Checkbox>
                  <Checkbox value="sms">Text message</Checkbox>
                </CheckboxGroup>
              </div>
            </DemoCard>

            <DemoCard
              title="Radio group"
              description="One choice out of a few; arrow keys move the selection."
            >
              <div className="space-y-5">
                <RadioGroup label="Billing period" name="billing" defaultValue="yearly">
                  <Radio value="monthly" description="Pay month by month, cancel any time.">
                    Monthly
                  </Radio>
                  <Radio value="yearly" description="Two months free.">
                    Yearly
                  </Radio>
                  <Radio value="custom" isDisabled>
                    Custom contract (ask sales)
                  </Radio>
                </RadioGroup>
                <RadioGroup label="Density" orientation="horizontal" defaultValue="comfortable">
                  <Radio value="compact" size="sm">
                    Compact
                  </Radio>
                  <Radio value="comfortable" size="sm">
                    Comfortable
                  </Radio>
                  <Radio value="spacious" size="sm">
                    Spacious
                  </Radio>
                </RadioGroup>
                <RadioGroup
                  label="Shipping speed"
                  isInvalid
                  errorMessage="Choose how fast the order should ship."
                >
                  <Radio value="standard">Standard</Radio>
                  <Radio value="express">Express</Radio>
                </RadioGroup>
                <RadioGroup label="Plan (locked)" defaultValue="team" isDisabled>
                  <Radio value="solo">Solo</Radio>
                  <Radio value="team">Team</Radio>
                </RadioGroup>
              </div>
            </DemoCard>

            <DemoCard title="Switch" description="For settings that take effect straight away.">
              <div className="flex flex-col gap-4">
                <Switch defaultSelected>Email notifications</Switch>
                <Switch description="Hide prices from members with the Viewer role.">
                  Private pricing
                </Switch>
                <Switch size="sm" defaultSelected>
                  Small switch
                </Switch>
                <Switch isDisabled>Disabled</Switch>
                <Switch isDisabled defaultSelected>
                  Disabled, on
                </Switch>
                <Switch
                  labelPosition="start"
                  defaultSelected
                  description="Label first, for settings rows."
                >
                  Two-step sign-in
                </Switch>
              </div>
            </DemoCard>

            <DemoCard
              title="Date field"
              description="Type a date segment by segment in the locale’s order."
            >
              <DateFieldDemos />
            </DemoCard>

            <DemoCard title="Time field">
              <TimeFieldDemos />
            </DemoCard>

            <DemoCard title="Date picker" description="Type the date or pick it from the calendar.">
              <DatePickerDemos />
            </DemoCard>

            <DemoCard
              title="Calendar"
              description="Arrow keys move by day and week, Page Up and Page Down by month."
            >
              <CalendarDemos />
            </DemoCard>

            <DemoCard
              title="File drop zone"
              description="Drop files, paste them, or use the button."
            >
              <div className="space-y-5">
                <FileDropZone
                  label="Drag and drop an invoice here"
                  description="PDF or PNG, one file"
                  acceptedFileTypes={['.pdf', 'image/png']}
                />
                <FileDropZone
                  label="Drag and drop product photos here"
                  description="Any image, several files"
                  browseLabel="Choose photos"
                  acceptedFileTypes={['image/*']}
                  allowsMultiple
                />
                <FileDropZone label="Uploads are paused" description="Storage is full" isDisabled />
              </div>
            </DemoCard>
          </div>
        </div>
      </PageContent>
    </Page>
  )
}
