'use client'

import { cn } from '@/lib/cn'
import { ChevronDown } from 'lucide-react'
import {
  ComboBox as AriaComboBox,
  ListBox,
  ListBoxItem,
  type ComboBoxProps,
} from 'react-aria-components'
import { Button } from './button'
import { Label, Input, FieldError, fieldStyles } from './field'
import { Popover } from './popover'

export interface ComboOption {
  id: string
  label: string
  disabled?: boolean
}
/** Search by label, submit an option id. */
export function Combobox({
  className,
  label,
  options,
  placeholder,
  ...props
}: Omit<ComboBoxProps<ComboOption>, 'children' | 'items' | 'defaultItems' | 'className'> & {
  className?: string
  label: string
  options: ComboOption[]
  placeholder?: string
}) {
  return (
    <AriaComboBox {...props} defaultItems={options} className={cn(fieldStyles, className)}>
      <Label>{label}</Label>
      <div className="flex items-center gap-1">
        <Input placeholder={placeholder} className="min-w-0 flex-1" />
        <Button aria-label={label + ' options'} variant="secondary">
          <ChevronDown aria-hidden="true" size={16} />
        </Button>
      </div>
      <Popover variant="menu" className="w-(--trigger-width)">
        <ListBox<ComboOption> className="max-h-64 overflow-y-auto p-1 outline-none">
          {(option) => (
            <ListBoxItem
              id={option.id}
              textValue={option.label}
              isDisabled={option.disabled}
              className="cursor-default rounded-md px-3 py-2 text-sm outline-none data-disabled:text-fg-disabled data-focused:bg-muted data-selected:font-semibold"
            >
              {option.label}
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
      <FieldError />
    </AriaComboBox>
  )
}
