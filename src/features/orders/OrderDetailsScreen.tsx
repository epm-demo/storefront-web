import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getOrder, type Order } from '../../api/requests'
import { isNotFound } from '../../api/problem'
import { EmptyState, ErrorState, LoadingState, Notice, StatusPill } from '../../components'
import { formatDateTime } from '../../domain/formatDate'
import { formatMoney } from '../../domain/money'
import { messages } from '../../messages'
import styles from './OrderDetailsScreen.module.css'

type DetailsState =
  | { kind: 'loading' }
  | { kind: 'ready'; order: Order }
  | { kind: 'notFound' }
  | { kind: 'error' }

const BACK_TO_ORDERS = '/orders'
const SHORT_ID_LENGTH = 8

function BackLink() {
  return (
    <Link to={BACK_TO_ORDERS} className={styles.backLink}>
      {messages.orderDetails.allOrders}
    </Link>
  )
}

function StatusNotice({ order }: { order: Order }) {
  if (order.status === 'PENDING') {
    return (
      <Notice variant="waiting" large role="note">
        {messages.orderDetails.pendingNote}
      </Notice>
    )
  }
  if (order.status !== 'REJECTED') return null
  return (
    <Notice variant="error" large role="note">
      <strong>{messages.orderDetails.rejectedLead}</strong>
      {order.rejectReason !== undefined && order.rejectReason.trim() !== '' && (
        <>
          <br />
          {messages.orderDetails.rejectedReason(order.rejectReason)}
        </>
      )}
    </Notice>
  )
}

function LinesTable({ order }: { order: Order }) {
  return (
    <div className="table-wrap">
      <table className="table table-details">
        <thead>
          <tr>
            <th scope="col">{messages.orderDetails.columnProduct}</th>
            <th scope="col">{messages.orderDetails.columnUnit}</th>
            <th scope="col" className="cell-num">{messages.orderDetails.columnQuantity}</th>
            <th scope="col" className="cell-num">{messages.orderDetails.columnUnitPrice}</th>
            <th scope="col" className="cell-num">{messages.orderDetails.columnLineTotal}</th>
          </tr>
        </thead>
        <tbody>
          {order.lines.map((line) => (
            <tr key={`${line.productId}-${line.unitName}`}>
              <th scope="row">{line.productName}</th>
              <td>{line.unitName}</td>
              <td className="cell-num">{line.quantity}</td>
              <td className="cell-num">{formatMoney(line.unitPrice)}</td>
              <td className="cell-num cell-strong">{formatMoney(line.lineTotal)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">{messages.orderDetails.orderTotal}</th>
            <td />
            <td />
            <td />
            <td className="cell-num">{formatMoney(order.total)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}

function SummaryItem({ label, children }: { label: string; children: string }) {
  return (
    <div className="stack-sm">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}

function OrderView({ order }: { order: Order }) {
  const shortId = order.id.slice(0, SHORT_ID_LENGTH)
  return (
    <>
      <div className={styles.titleRow}>
        <h1 title={order.id}>{messages.orderDetails.title(shortId)}</h1>
        <StatusPill status={order.status} large />
      </div>
      <p className="text-muted">{order.id}</p>
      <dl className="summary-list">
        <SummaryItem label={messages.orderDetails.placed}>{formatDateTime(order.createdAt)}</SummaryItem>
        <SummaryItem label={messages.orderDetails.lines}>{String(order.lines.length)}</SummaryItem>
        <SummaryItem label={messages.orderDetails.total}>{formatMoney(order.total)}</SummaryItem>
      </dl>
      <StatusNotice order={order} />
      <LinesTable order={order} />
    </>
  )
}

export function OrderDetailsScreen() {
  const { orderId = '' } = useParams()
  return <LoadedOrderDetails key={orderId} orderId={orderId} />
}

function LoadedOrderDetails({ orderId }: { orderId: string }) {
  const [state, setState] = useState<DetailsState>({ kind: 'loading' })
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    getOrder(orderId)
      .then((order) => {
        if (!controller.signal.aborted) setState({ kind: 'ready', order })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setState({ kind: isNotFound(error) ? 'notFound' : 'error' })
      })
    return () => controller.abort()
  }, [orderId, reloadKey])

  const retry = useCallback(() => {
    setState({ kind: 'loading' })
    setReloadKey((key) => key + 1)
  }, [])

  return (
    <main className="page stack-lg">
      <BackLink />
      {state.kind === 'loading' && <LoadingState label={messages.common.loading} />}
      {state.kind === 'error' && (
        <ErrorState
          title={messages.states.lists.orderDetailsErrorTitle}
          body={messages.states.lists.orderDetailsErrorBody}
          onRetry={retry}
        />
      )}
      {state.kind === 'notFound' && (
        <EmptyState title={messages.orderDetails.notFoundTitle} body={messages.orderDetails.notFoundBody} />
      )}
      {state.kind === 'ready' && <OrderView order={state.order} />}
    </main>
  )
}
