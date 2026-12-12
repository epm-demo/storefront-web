import { useCallback, useEffect, useRef, useState } from 'react'
import { listOrders, type Order } from '../../api/requests'
import { EmptyState, ErrorState, LoadingState, LoadMore, ShortOrderId, StatusPill } from '../../components'
import { formatDateTime } from '../../domain/formatDate'
import { formatMoney } from '../../domain/money'
import { messages } from '../../messages'

type InitialLoad = 'loading' | 'error' | 'ready'

interface OrdersState {
  items: Order[]
  nextCursor?: string
  initial: InitialLoad
  loadingMore: boolean
  loadMoreFailed: boolean
}

const INITIAL_STATE: OrdersState = {
  items: [],
  initial: 'loading',
  loadingMore: false,
  loadMoreFailed: false,
}

function OrdersTable({ orders }: { orders: Order[] }) {
  return (
    <div className="table-wrap">
      <table className="table table-orders">
        <thead>
          <tr>
            <th scope="col">{messages.orders.columnOrder}</th>
            <th scope="col">{messages.orders.columnDate}</th>
            <th scope="col">{messages.orders.columnStatus}</th>
            <th scope="col" className="cell-num">{messages.orders.columnTotal}</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <th scope="row">
                <ShortOrderId orderId={order.id} to={`/orders/${order.id}`} />
              </th>
              <td>{formatDateTime(order.createdAt)}</td>
              <td>
                <StatusPill status={order.status} />
              </td>
              <td className="cell-num cell-strong">{formatMoney(order.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function OrdersScreen() {
  const [state, setState] = useState<OrdersState>(INITIAL_STATE)
  const [reloadKey, setReloadKey] = useState(0)
  const loadMoreRequest = useRef<AbortController | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    listOrders()
      .then((page) => {
        if (controller.signal.aborted) return
        setState({ ...INITIAL_STATE, items: page.items, nextCursor: page.nextCursor, initial: 'ready' })
      })
      .catch(() => {
        if (controller.signal.aborted) return
        setState({ ...INITIAL_STATE, initial: 'error' })
      })
    return () => {
      controller.abort()
      loadMoreRequest.current?.abort()
    }
  }, [reloadKey])

  const retryInitial = useCallback(() => {
    setState(INITIAL_STATE)
    setReloadKey((key) => key + 1)
  }, [])

  const loadMore = useCallback(() => {
    const cursor = state.nextCursor
    if (cursor === undefined) return
    const controller = new AbortController()
    loadMoreRequest.current?.abort()
    loadMoreRequest.current = controller
    setState((current) => ({ ...current, loadingMore: true, loadMoreFailed: false }))
    listOrders(cursor)
      .then((page) => {
        if (controller.signal.aborted) return
        setState((current) => ({
          ...current,
          items: [...current.items, ...page.items],
          nextCursor: page.nextCursor,
          loadingMore: false,
        }))
      })
      .catch(() => {
        if (controller.signal.aborted) return
        setState((current) => ({ ...current, loadingMore: false, loadMoreFailed: true }))
      })
  }, [state.nextCursor])

  return (
    <main className="page stack-lg">
      <div className="title-row">
        <h1>{messages.orders.title}</h1>
        <span className="text-muted">{messages.orders.sortNote}</span>
      </div>
      {state.initial === 'loading' && <LoadingState label={messages.states.lists.ordersLoading} />}
      {state.initial === 'error' && (
        <ErrorState
          title={messages.states.lists.ordersErrorTitle}
          body={messages.states.lists.ordersErrorBody}
          onRetry={retryInitial}
        />
      )}
      {state.initial === 'ready' && state.items.length === 0 && (
        <EmptyState
          title={messages.states.lists.ordersEmptyTitle}
          body={messages.states.lists.ordersEmptyBody}
        />
      )}
      {state.initial === 'ready' && state.items.length > 0 && (
        <>
          <OrdersTable orders={state.items} />
          <LoadMore
            hasMore={state.nextCursor !== undefined}
            loading={state.loadingMore}
            error={state.loadMoreFailed ? messages.states.lists.loadMoreOrdersError : undefined}
            onLoadMore={loadMore}
          />
        </>
      )}
    </main>
  )
}
