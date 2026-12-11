import { Link, Navigate, useLocation } from 'react-router-dom'
import { RichText, ShortOrderId, StatusPill } from '../../components'
import { ClockIcon } from '../../components/icons'
import { config } from '../../config/config'
import { formatMoney } from '../../domain/money'
import { messages } from '../../messages'
import { isPlacedOrderSnapshot } from './placedOrderSnapshot'

const LEAD_SHORT_ID_LENGTH = 8

export function OrderPlacedScreen() {
  const { state } = useLocation() as { state: unknown }
  if (!isPlacedOrderSnapshot(state)) return <Navigate to="/orders" replace />

  const shortId = state.orderId.slice(0, LEAD_SHORT_ID_LENGTH)
  return (
    <main className="page-center">
      <div className="card-hero card-confirm">
        <div className="icon-circle icon-circle-pending">
          <ClockIcon size={28} />
        </div>
        <div className="stack">
          <h1>{messages.orderPlaced.title}</h1>
          <p className="text-lead">
            <RichText content={messages.orderPlaced.lead(shortId, config.supplierName)} />
          </p>
        </div>
        <div className="summary-strip">
          <ShortOrderId orderId={state.orderId} />
          <StatusPill status="PENDING" />
          <span className="text-muted">{messages.common.linesCount(state.lineCount)}</span>
          <span className="summary-strip-end">{messages.orderPlaced.totalLabel(formatMoney(state.total))}</span>
        </div>
        <div className="stack">
          <h2>{messages.orderPlaced.whatNext}</h2>
          <p><RichText content={messages.orderPlaced.nextEmail} /></p>
          <p><RichText content={messages.orderPlaced.nextOrders} /></p>
        </div>
        <div className="row">
          <Link to="/orders" className="btn btn-primary">{messages.orderPlaced.goToOrders}</Link>
          <Link to="/catalog" className="btn btn-secondary">{messages.orderPlaced.backToCatalog}</Link>
        </div>
      </div>
    </main>
  )
}
