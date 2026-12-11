import type { ReactNode } from 'react'
import { InboxIcon } from './icons'

interface EmptyStateProps {
  title: string
  body: string
  action?: ReactNode
}

export function EmptyState({ title, body, action }: EmptyStateProps) {
  return (
    <div className="card state-panel">
      <div className="icon-circle icon-circle-sm icon-circle-neutral">
        <InboxIcon />
      </div>
      <h2>{title}</h2>
      <p className="state-panel-text">{body}</p>
      {action}
    </div>
  )
}
