'use client'

import {
  SegmentedControl,
  SegmentedControlItem,
  type SegmentedControlItemProps,
  type SegmentedControlProps,
} from './button-group'
export function Toggle(props: SegmentedControlItemProps) {
  return <SegmentedControlItem {...props} />
}
export function ToggleGroup(props: SegmentedControlProps) {
  return <SegmentedControl selectionMode="multiple" disallowEmptySelection={false} {...props} />
}
