'use client'

import { Sheet, type SheetProps } from './sheet'

export function Drawer(props: Omit<SheetProps, 'side'>) {
  return <Sheet {...props} side="bottom" />
}
export {
  SheetTrigger as DrawerTrigger,
  SheetTitle as DrawerTitle,
  SheetHeader as DrawerHeader,
  SheetBody as DrawerBody,
  SheetFooter as DrawerFooter,
  SheetClose as DrawerClose,
} from './sheet'
