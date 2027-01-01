import { useId } from 'react'

type Props = {
  label: string
  /** `YYYY-MM-DD`, or `undefined` for an empty field. */
  value: string | undefined
  onChange: (value: string | undefined) => void
  hint: string
}

/** A labelled date control, laid out and sized like `NumberField`. */
export function DateField({ label, value, onChange, hint }: Props) {
  const id = useId()
  const hintId = `${id}-hint`

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-ink-secondary">
        {label}
      </label>
      <input
        id={id}
        type="date"
        max="9999-12-31"
        aria-describedby={hintId}
        className="h-10 w-full min-w-0 appearance-none rounded-lg border border-hairline
          bg-surface px-3 text-base tabular-nums sm:text-sm"
        value={value ?? ''}
        onChange={(event) => {
          // Browsers allow years beyond four digits, which the schema rejects —
          // and a rejected autosave would be replaced by the example plan.
          const next = event.target.value
          if (next === '') onChange(undefined)
          else if (/^\d{4}-/.test(next)) onChange(next)
        }}
      />
      <p id={hintId} className="text-xs leading-snug text-ink-muted">
        {hint}
      </p>
    </div>
  )
}
