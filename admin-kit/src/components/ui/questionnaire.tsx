'use client'

import { cn } from '@/lib/cn'
import { useState } from 'react'
import { Button } from './button'
import { CheckboxGroup, Checkbox } from './checkbox'
import { RadioGroup, Radio } from './radio-group'
import { TextField } from './text-field'

type Question = { id: string; label: string; optional?: boolean } & (
  { kind: 'text' } | { kind: 'single' | 'multiple'; options: string[] }
)
export type Answers = Record<string, string[]>
/** A small wizard. The parent owns submission and persistence. */
export function Questionnaire({
  className,
  questions,
  onComplete,
}: {
  className?: string
  questions: Question[]
  onComplete: (answers: Answers) => void
}) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const q = questions[step]
  if (!q) return null
  const selected = Object.hasOwn(answers, q.id) ? (answers[q.id] ?? []) : []
  const update = (next: string[]) => {
    setAnswers({ ...answers, [q.id]: next })
  }
  const last = step === questions.length - 1
  return (
    <div className={cn('space-y-4', className)}>
      <p role="status" className="text-xs text-fg-muted">
        Step {step + 1} of {questions.length} · {q.label}
      </p>
      <div key={q.id}>
        {q.kind === 'text' ? (
          <TextField label={q.label} value={selected[0] ?? ''} onChange={(v) => update([v])} />
        ) : q.kind === 'single' ? (
          <RadioGroup label={q.label} value={selected[0] ?? ''} onChange={(v) => update([v])}>
            {q.options.map((value) => (
              <Radio key={value} value={value}>
                {value}
              </Radio>
            ))}
          </RadioGroup>
        ) : (
          <CheckboxGroup label={q.label} value={selected} onChange={update}>
            {q.options.map((value) => (
              <Checkbox key={value} value={value}>
                {value}
              </Checkbox>
            ))}
          </CheckboxGroup>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" isDisabled={step === 0} onPress={() => setStep(step - 1)}>
          Back
        </Button>
        <Button
          isDisabled={!q.optional && !selected.some((v) => v.trim())}
          onPress={() => (last ? onComplete(answers) : setStep(step + 1))}
        >
          {last ? 'Finish' : 'Next'}
        </Button>
      </div>
    </div>
  )
}
