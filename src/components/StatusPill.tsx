import type { OrderStatus } from '../api/requests'
import { messages } from '../messages'
import { CheckIcon, ClockIcon, CrossIcon } from './icons'

interface StatusPillProps {
  status: OrderStatus
  large?: boolean
}

const PILLS = {
  PENDING: { className: 'status-pending', label: messages.status.pending, Icon: ClockIcon },
  ACCEPTED: { className: 'status-accepted', label: messages.status.accepted, Icon: CheckIcon },
  REJECTED: { className: 'status-rejected', label: messages.status.rejected, Icon: CrossIcon },
} satisfies Record<OrderStatus, { className: string; label: string; Icon: typeof ClockIcon }>

export function StatusPill({ status, large = false }: StatusPillProps) {
  const { className, label, Icon } = PILLS[status]
  return (
    <span className={`status-pill ${className}${large ? ' status-pill-lg' : ''}`}>
      <Icon size={15} strokeWidth={2.2} />
      {label}
    </span>
  )
}
