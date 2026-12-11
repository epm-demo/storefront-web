import { messages } from '../messages'
import { WarningIcon } from './icons'

interface ErrorStateProps {
  title: string
  body?: string
  onRetry: () => void
}

export function ErrorState({ title, body, onRetry }: ErrorStateProps) {
  return (
    <div className="card state-panel" role="alert">
      <div className="icon-circle icon-circle-sm icon-circle-error">
        <WarningIcon size={22} />
      </div>
      <h2>{title}</h2>
      {body !== undefined && <p className="state-panel-text">{body}</p>}
      <button type="button" className="btn btn-secondary btn-compact" onClick={onRetry}>
        {messages.common.tryAgain}
      </button>
    </div>
  )
}
