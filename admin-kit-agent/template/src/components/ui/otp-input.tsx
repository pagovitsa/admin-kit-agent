'use client'

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

import { Label, controlStyles, fieldStyles } from '@/components/ui/field'
import { cn } from '@/lib/cn'

function toDigits(text: string, max: number): string {
  return text.replace(/\D/g, '').slice(0, max)
}

export interface OtpInputProps {
  /** Visible label for the whole code, e.g. "Verification code". */
  label: ReactNode
  /** Number of digits. */
  length?: number
  /** Controlled code (digits only, no gaps). */
  value?: string
  defaultValue?: string
  onChange?: (code: string) => void
  /** Called once each time every cell becomes filled. */
  onComplete?: (code: string) => void
  /** Submits the code with a form under this name. */
  name?: string
  description?: ReactNode
  /** Shown, and linked to the group, while `isInvalid` is set. */
  errorMessage?: ReactNode
  isDisabled?: boolean
  isInvalid?: boolean
  autoFocus?: boolean
  className?: string
}

/**
 * One-time-code input. The code is a gapless string: typing fills the first empty cell, pasting or
 * SMS autofill of a full code fills every cell, Backspace deletes backwards, arrows/Home/End move.
 */
export function OtpInput({
  label,
  length = 6,
  value,
  defaultValue = '',
  onChange,
  onComplete,
  name,
  description,
  errorMessage,
  isDisabled = false,
  isInvalid = false,
  autoFocus = false,
  className,
}: OtpInputProps) {
  const id = useId()
  const cells = useRef<Array<HTMLInputElement | null>>([])
  const [internal, setInternal] = useState(() => toDigits(defaultValue, length))
  const code = toDigits(value ?? internal, length)

  const descriptionId = description ? `${id}-description` : undefined
  const errorId = isInvalid && errorMessage ? `${id}-error` : undefined
  const describedBy = [descriptionId, errorId].filter(Boolean).join(' ') || undefined

  function focusCell(index: number) {
    cells.current[Math.max(0, Math.min(index, length - 1))]?.focus()
  }

  function commit(next: string, focusIndex: number) {
    if (next !== code) {
      if (value === undefined) setInternal(next)
      onChange?.(next)
      if (next.length === length) onComplete?.(next)
    }
    focusCell(focusIndex)
  }

  function insert(index: number, text: string) {
    const digits = toDigits(text, length)
    if (digits === '') return
    const start = digits.length === length ? 0 : Math.min(index, code.length)
    const next = (code.slice(0, start) + digits + code.slice(start + digits.length)).slice(
      0,
      length,
    )
    commit(next, start + digits.length)
  }

  function remove(index: number) {
    const target = Math.min(index, code.length - 1)
    if (target < 0) {
      focusCell(0)
      return
    }
    commit(code.slice(0, target) + code.slice(target + 1), target)
  }

  function handleChange(index: number, raw: string) {
    if (raw === '') {
      if (index < code.length) remove(index)
      return
    }
    let digits = raw.replace(/\D/g, '')
    const current = code[index]
    // Typing into a filled cell yields old + new digit; keep only the new one.
    if (current !== undefined && digits.length === 2 && digits.includes(current)) {
      digits = digits.replace(current, '')
    }
    insert(index, digits)
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case 'Backspace':
        event.preventDefault()
        remove(index)
        break
      case 'Delete':
        event.preventDefault()
        if (index < code.length) remove(index)
        break
      case 'ArrowLeft':
        event.preventDefault()
        focusCell(index - 1)
        break
      case 'ArrowRight':
        event.preventDefault()
        focusCell(index + 1)
        break
      case 'Home':
        event.preventDefault()
        focusCell(0)
        break
      case 'End':
        event.preventDefault()
        focusCell(code.length)
        break
    }
  }

  return (
    <div
      data-disabled={isDisabled || undefined}
      data-invalid={isInvalid || undefined}
      className={cn(fieldStyles, className)}
    >
      <Label id={`${id}-label`} htmlFor={`${id}-0`}>
        {label}
      </Label>
      <div
        role="group"
        dir="ltr"
        aria-labelledby={`${id}-label`}
        aria-describedby={describedBy}
        className="flex gap-2"
      >
        {Array.from({ length }, (_, index) => (
          <input
            key={index}
            ref={(element) => {
              cells.current[index] = element
            }}
            id={`${id}-${index}`}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="one-time-code"
            autoFocus={autoFocus && index === 0}
            spellCheck={false}
            disabled={isDisabled}
            aria-label={`Digit ${index + 1} of ${length}`}
            aria-invalid={isInvalid || undefined}
            value={code[index] ?? ''}
            onChange={(event) => handleChange(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={(event) => {
              event.preventDefault()
              insert(index, event.clipboardData.getData('text'))
            }}
            onFocus={(event) => event.target.select()}
            className={cn(
              controlStyles,
              'h-11 w-10 p-0 text-center text-base leading-6 font-semibold tabular-nums caret-transparent',
              'focus:border-brand focus:ring-4 focus:ring-brand/20',
              'aria-invalid:border-danger aria-invalid:focus:ring-danger/20',
              'disabled:cursor-not-allowed disabled:bg-disabled disabled:text-fg-disabled',
            )}
          />
        ))}
      </div>
      {name ? <input type="hidden" name={name} value={code} /> : null}
      {description ? (
        <p id={descriptionId} className="text-xs leading-4 text-fg-subtle">
          {description}
        </p>
      ) : null}
      {errorId ? (
        <p id={errorId} className="text-xs leading-4 text-danger">
          {errorMessage}
        </p>
      ) : null}
    </div>
  )
}
