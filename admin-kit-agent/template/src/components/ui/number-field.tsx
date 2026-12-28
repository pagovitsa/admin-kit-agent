'use client'

import { Minus, Plus } from 'lucide-react'
import {
  use,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import {
  Button as AriaButton,
  InputContext,
  NumberField as AriaNumberField,
  NumberFieldStateContext,
  composeRenderProps,
  useLocale,
  useSlottedContext,
  type ButtonProps as AriaButtonProps,
  type NumberFieldProps as AriaNumberFieldProps,
  type ValidationResult,
} from 'react-aria-components'

import { buttonVariants } from '@/components/ui/button'
import { Description, FieldError, FieldGroup, Label, fieldStyles } from '@/components/ui/field'
import { InputGroupInput } from '@/components/ui/input-group'
import { localeConfig } from '@/config/locale'
import { cn } from '@/lib/cn'
import { DisplayLocale } from '@/lib/display-locale'
import {
  hasNumberSeparator,
  parseNumberInput,
  toLocaleNumberText,
  type NumberInputError,
} from '@/lib/number-input'

/** Text being typed that the field has not committed yet. */
interface NumberDraft {
  /** Exactly what the input shows. */
  text: string
  /** The formatted value the input showed before the edit began. */
  baseline: string
  /** What React Aria currently holds for the input: the draft as a plain number, or the baseline. */
  mirrored: string
  /** False once the person wrote a separator; until then every separator came from the formatter. */
  trusted: boolean
  /** Why the text cannot be accepted as it stands; blocks form submission from the first keystroke. */
  pending: NumberInputError | null
  /** The same reason once a commit (blur, Enter, submit) was attempted: shown to the person. */
  error: NumberInputError | null
}

export interface NumberFieldProps extends AriaNumberFieldProps {
  label?: ReactNode
  description?: ReactNode
  errorMessage?: string | ((validation: ValidationResult) => string)
  placeholder?: string
  /** Called with the reason when typed text is refused, and with `null` when the refusal is gone. */
  onInputError?: (error: NumberInputError | null) => void
}

/** Keeps React Aria's own per-key filter, which knows one locale only, away from the input. */
function bypassLocaleKeyFilter(element: HTMLDivElement | null) {
  if (!element) return
  const stop = (event: Event) => {
    if (event.target instanceof HTMLInputElement) event.stopPropagation()
  }
  element.addEventListener('beforeinput', stop, true)
  return () => element.removeEventListener('beforeinput', stop, true)
}

/**
 * Sits between React Aria's NumberField and its input. While the person types, the input shows
 * their text untouched and React Aria only ever receives a number the parser accepted (or the
 * previous value), so its single-locale parser can never reinterpret "12,50". Stepping, the wheel,
 * blur and Enter stay React Aria's.
 */
function NumberInputGuard({
  draft,
  onDraftChange,
  isRequired,
  formatOptions,
  minValue,
  maxValue,
  step,
  children,
}: Pick<AriaNumberFieldProps, 'formatOptions' | 'minValue' | 'maxValue' | 'step' | 'isRequired'> & {
  draft: NumberDraft | null
  onDraftChange: (draft: NumberDraft | null) => void
  children: ReactNode
}) {
  const input = useSlottedContext(InputContext)
  const state = use(NumberFieldStateContext)
  const { locale } = useLocale()

  const shown = input?.value === undefined ? '' : String(input.value)
  // React Aria changed the text itself (a step, the wheel, a new controlled value): the draft is over.
  const isStale = draft !== null && draft.mirrored !== shown
  const active = isStale ? null : draft

  useLayoutEffect(() => {
    if (isStale) onDraftChange(null)
  }, [isStale, onDraftChange])

  if (!input || !state) return children

  function read(text: string, trusted: boolean) {
    return parseNumberInput(text, {
      displayLocale: locale,
      separators: trusted ? 'display' : 'typed',
      formatOptions,
      minValue,
      maxValue,
      step,
    })
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    if (!state) return
    const text = event.target.value
    const native = event.nativeEvent
    const inputType = native instanceof InputEvent ? native.inputType : ''
    const inserted = native instanceof InputEvent ? native.data : null
    const locales = [locale, ...localeConfig.numberInputLocales]
    // Deleting adds nothing; typing adds `inserted`; a paste, a drop or anything unknown
    // may have replaced everything, so the whole text counts as written by the person.
    let wroteSeparator = hasNumberSeparator(text, locales)
    if (inputType.startsWith('delete')) wroteSeparator = false
    else if (inputType === 'insertText' && inserted !== null) {
      wroteSeparator = hasNumberSeparator(inserted, locales)
    }
    const trusted = (active?.trusted ?? true) && !wroteSeparator
    const baseline = active?.baseline ?? shown
    const parsed = read(text, trusted)
    const result =
      isRequired && parsed.status === 'empty'
        ? {
            status: 'invalid' as const,
            error: { code: 'invalid' as const, message: 'Enter a number. Use 0 for zero.' },
          }
        : parsed
    let mirrored = baseline
    if (result.status === 'valid') mirrored = toLocaleNumberText(result.canonical, locale)
    else if (result.status === 'empty') mirrored = ''
    state.setInputValue(mirrored)
    const pending = result.status === 'invalid' ? result.error : null
    onDraftChange({
      text,
      baseline,
      mirrored,
      trusted,
      pending,
      error: active?.error ? pending : null,
    })
  }

  /** Before React Aria commits: accept the draft, or keep it on screen with the reason it was refused. */
  function settle() {
    if (!active) return
    onDraftChange(active.pending ? { ...active, error: active.pending } : null)
  }

  function handleBlur(event: FocusEvent<HTMLInputElement>) {
    settle()
    input?.onBlur?.(event)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape' && active && state) {
      event.stopPropagation()
      state.setInputValue(active.baseline)
      onDraftChange(null)
      return
    }
    if (event.key === 'Enter') settle()
    input?.onKeyDown?.(event)
  }

  return (
    <div
      data-number-edit={active && !active.pending ? 'pending' : undefined}
      ref={bypassLocaleKeyFilter}
      className="contents"
    >
      <InputContext
        value={{
          ...input,
          value: active ? active.text : input.value,
          onChange: handleChange,
          onBlur: handleBlur,
          onKeyDown: handleKeyDown,
          // React Aria's versions of these parse with its single locale; the guard replaces them.
          onPaste: undefined,
          onBeforeInput: undefined,
          onCompositionStart: undefined,
          onCompositionEnd: undefined,
        }}
      >
        {children}
      </InputContext>
    </div>
  )
}

/**
 * Numeric input with stepper buttons. Arrow keys, Page Up/Down, Home/End and the scroll wheel also
 * step. Format with `formatOptions` (currency, percent, unit) instead of typing symbols into the label.
 *
 * Typed and pasted numbers are read by `src/lib/number-input.ts`: English and Greek separators are
 * both understood, and text that is ambiguous, malformed, out of range or off the step is refused
 * with a message while the previous value stays. Nothing is clamped, snapped or rounded silently.
 * While text is refused the field is also invalid for its form: submitting focuses it and shows
 * the reason. Custom `children` get a FieldError appended, so they should not bring their own.
 */
export function NumberField({
  label,
  description,
  errorMessage,
  placeholder,
  className,
  children,
  isInvalid,
  validate,
  onInputError,
  ...props
}: NumberFieldProps) {
  const [draft, setDraft] = useState<NumberDraft | null>(null)
  const pending = draft?.pending ?? null
  const error = draft?.error ?? null
  const code = pending?.code ?? null
  const reason = pending?.message ?? null
  const message = error?.message ?? null

  const report = useEffectEvent((next: NumberInputError | null) => onInputError?.(next))
  useEffect(() => {
    if (code === null || reason === null) return
    report({ code, message: reason })
    return () => report(null)
  }, [code, reason])

  return (
    <DisplayLocale>
      <AriaNumberField
        {...props}
        // `undefined`, not `false`, when nothing is wrong: a controlled flag switches off React
        // Aria's own validation (required, `validate`).
        isInvalid={error !== null ? true : isInvalid}
        // Refused text makes the field invalid for the form as well, so it cannot be submitted
        // with the previous value while the person believes the new one went in.
        validate={(value) => pending?.message ?? validate?.(value)}
        className={composeRenderProps(className, (value) => cn(fieldStyles, value))}
      >
        {(renderProps) => (
          <NumberInputGuard
            draft={draft}
            onDraftChange={setDraft}
            isRequired={props.isRequired}
            formatOptions={props.formatOptions}
            minValue={props.minValue}
            maxValue={props.maxValue}
            step={props.step}
          >
            {children === undefined || children === null ? (
              <>
                {label ? <Label>{label}</Label> : null}
                <FieldGroup>
                  <InputGroupInput placeholder={placeholder} className="tabular-nums" />
                  <NumberFieldStepper slot="decrement">
                    <Minus aria-hidden="true" strokeWidth={1.5} />
                  </NumberFieldStepper>
                  <NumberFieldStepper slot="increment">
                    <Plus aria-hidden="true" strokeWidth={1.5} />
                  </NumberFieldStepper>
                </FieldGroup>
                {description ? <Description>{description}</Description> : null}
                <FieldError>{message ?? errorMessage}</FieldError>
              </>
            ) : (
              <>
                {typeof children === 'function' ? children(renderProps) : children}
                <FieldError>{message ?? undefined}</FieldError>
              </>
            )}
            {message ? (
              <span role="alert" className="sr-only">
                {message}
              </span>
            ) : null}
          </NumberInputGuard>
        )}
      </AriaNumberField>
    </DisplayLocale>
  )
}

/** Stepper segment for a NumberField group. `slot` must be "increment" or "decrement"; the field names it. */
export function NumberFieldStepper({ className, ...props }: AriaButtonProps) {
  return (
    <AriaButton
      {...props}
      className={composeRenderProps(className, (value) =>
        cn(
          buttonVariants({ variant: 'ghost', size: 'lg', square: true }),
          'h-full w-9 rounded-none border-s border-line text-icon-subtle [&_svg]:size-4',
          'data-hovered:text-icon data-pressed:translate-y-0 data-pressed:bg-muted',
          value,
        ),
      )}
    />
  )
}
