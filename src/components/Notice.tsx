import type { ReactNode } from 'react'
import { CheckIcon, ClockIcon, InfoIcon, WarningIcon } from './icons'

export type NoticeVariant = 'success' | 'waiting' | 'error' | 'neutral'

interface NoticeProps {
  variant: NoticeVariant
  children: ReactNode
  large?: boolean
  role?: 'alert' | 'status' | 'note'
}

const ICONS: Record<NoticeVariant, () => ReactNode> = {
  success: () => <CheckIcon size={20} />,
  waiting: () => <ClockIcon size={20} />,
  error: () => <WarningIcon size={20} />,
  neutral: () => <InfoIcon size={20} />,
}

export function Notice({ variant, children, large = false, role }: NoticeProps) {
  const resolvedRole = role ?? (variant === 'error' ? 'alert' : 'status')
  const className = `notice notice-${variant}${large ? ' notice-lg' : ''}`
  return (
    <div className={className} role={resolvedRole}>
      <span className="notice-icon">{ICONS[variant]()}</span>
      <span>{children}</span>
    </div>
  )
}
