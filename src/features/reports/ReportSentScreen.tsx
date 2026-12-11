import { Link, Navigate, useLocation } from 'react-router-dom'
import { RichText } from '../../components'
import { MailIcon } from '../../components/icons'
import { formatDate } from '../../domain/formatDate'
import { messages } from '../../messages'

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

interface ReportPeriod {
  from: string
  to: string
}

function readPeriod(state: unknown): ReportPeriod | undefined {
  if (typeof state !== 'object' || state === null) return undefined
  const { from, to } = state as Partial<Record<keyof ReportPeriod, unknown>>
  if (typeof from !== 'string' || typeof to !== 'string') return undefined
  return ISO_DATE.test(from) && ISO_DATE.test(to) ? { from, to } : undefined
}

export function ReportSentScreen() {
  const period = readPeriod(useLocation().state)
  if (!period) return <Navigate to="/reports" replace />

  const periodText = `${formatDate(period.from)} - ${formatDate(period.to)}`
  return (
    <main className="page-center">
      <div className="card-hero card-confirm-sm">
        <div className="icon-circle icon-circle-accent">
          <MailIcon size={28} />
        </div>
        <div className="stack">
          <h1>{messages.reportSent.title}</h1>
          <p className="text-lead">
            <RichText content={messages.reportSent.lead(messages.report.salesByProduct, periodText)} />
          </p>
        </div>
        <p className="summary-strip">{messages.reportSent.storageNote}</p>
        <div className="row">
          <Link to="/reports" className="btn btn-primary">
            {messages.reportSent.requestAnother}
          </Link>
          <Link to="/catalog" className="btn btn-secondary">
            {messages.reportSent.backToCatalog}
          </Link>
        </div>
      </div>
    </main>
  )
}
