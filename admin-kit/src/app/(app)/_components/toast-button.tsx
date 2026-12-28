'use client'

import { toast } from 'sonner'

import { Button, type ButtonProps } from '@/components/ui/button'

export interface ToastButtonProps extends Omit<ButtonProps, 'onPress'> {
  /** Confirmation shown when the button is pressed. */
  message: string
}

/** Button for sample actions that have no back end: pressing it confirms the action with a toast. */
export function ToastButton({ message, ...props }: ToastButtonProps) {
  return <Button {...props} onPress={() => toast.success(message)} />
}
