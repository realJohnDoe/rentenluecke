import { Button } from './ui/Button'
import { downloadText } from '../download'
import { de } from '../i18n/de'

type Props = {
  /** The stored string that couldn't be read. */
  raw: string
  onDiscard: () => void
}

export function UnreadablePlanNotice({ raw, onDiscard }: Props) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-2 rounded-lg border border-critical bg-surface px-3 py-2
        text-xs text-critical"
    >
      <p className="font-medium">{de.unreadablePlanTitle}</p>
      <p>{de.unreadablePlanText}</p>
      <div className="flex flex-wrap gap-2 sm:gap-3">
        <Button
          onClick={() => downloadText(raw, 'application/json', 'rentenplan-gespeichert.json')}
        >
          {de.unreadablePlanDownload}
        </Button>
        <Button tone="critical" onClick={onDiscard}>
          {de.unreadablePlanDiscard}
        </Button>
      </div>
    </div>
  )
}
