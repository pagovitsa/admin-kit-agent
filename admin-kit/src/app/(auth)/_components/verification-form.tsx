'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { OtpInput } from '@/components/ui/otp-input'
import { formatNumber } from '@/lib/format'

import { usePendingSubmit } from './use-pending-submit'

const CODE_LENGTH = 6
const RESEND_COOLDOWN_SECONDS = 30

/** Two-step verification: a six-digit code, with a resend button that unlocks after a visible cooldown. */
export function VerificationForm() {
  const router = useRouter()
  const { isPending, run } = usePendingSubmit()
  const cells = useRef<HTMLDivElement>(null)
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [secondsLeft, setSecondsLeft] = useState(RESEND_COOLDOWN_SECONDS)
  const isCoolingDown = secondsLeft > 0

  useEffect(() => {
    if (!isCoolingDown) return
    const interval = window.setInterval(() => {
      setSecondsLeft((seconds) => Math.max(0, seconds - 1))
    }, 1000)
    return () => window.clearInterval(interval)
  }, [isCoolingDown])

  function focusCell(index: number) {
    cells.current?.querySelectorAll<HTMLInputElement>('input[inputmode="numeric"]')[index]?.focus()
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (code.length < CODE_LENGTH) {
      setError(`Enter all ${CODE_LENGTH} digits of the code.`)
      focusCell(code.length)
      return
    }
    run(() => {
      toast.success('Code confirmed. You are signed in.')
      router.push('/')
    })
  }

  function handleResend() {
    setCode('')
    setError(null)
    setSecondsLeft(RESEND_COOLDOWN_SECONDS)
    toast.success('A new code is on its way. The old one no longer works.')
    focusCell(0)
  }

  return (
    <Form onSubmit={handleSubmit}>
      <div ref={cells}>
        <OtpInput
          label="Verification code"
          name="code"
          length={CODE_LENGTH}
          value={code}
          onChange={(next) => {
            setCode(next)
            setError(null)
          }}
          description="You can paste the whole code into any box."
          isInvalid={error !== null}
          errorMessage={error}
        />
      </div>
      <Button type="submit" size="lg" className="w-full" isPending={isPending}>
        {isPending ? 'Checking code…' : 'Confirm'}
      </Button>
      <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm leading-5 text-fg-subtle">
        <span>No code yet?</span>
        <Button
          variant="ghost"
          size="sm"
          className="tabular-nums"
          isDisabled={isCoolingDown || isPending}
          onPress={handleResend}
        >
          {isCoolingDown ? `Resend code in ${formatNumber(secondsLeft)}s` : 'Resend code'}
        </Button>
      </div>
    </Form>
  )
}
