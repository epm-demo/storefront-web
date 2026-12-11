import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { placeOrder } from '../../api/requests'
import { problemMessage } from '../../api/problem'
import { EmptyState, Notice } from '../../components'
import { toPlaceOrderLines } from '../../domain/cart'
import { formatMoney } from '../../domain/money'
import { useCart } from '../../domain/useCart'
import { messages } from '../../messages'
import { CartLineRow } from './CartLineRow'
import styles from './CartScreen.module.css'
import type { PlacedOrderSnapshot } from './placedOrderSnapshot'

export function CartScreen() {
  const cart = useCart()
  const navigate = useNavigate()
  const [isPlacing, setIsPlacing] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)

  async function handlePlaceOrder() {
    setIsPlacing(true)
    setFailure(null)
    try {
      const { orderId } = await placeOrder(toPlaceOrderLines(cart.lines))
      const snapshot: PlacedOrderSnapshot = {
        orderId,
        lineCount: cart.lineCount,
        total: cart.total,
      }
      cart.clear()
      navigate('/orders/placed', { state: snapshot, replace: true })
    } catch (error) {
      setFailure(problemMessage(error, messages.common.genericError))
      setIsPlacing(false)
    }
  }

  if (cart.lineCount === 0) {
    return (
      <main className="page">
        <div className="title-row">
          <h1>{messages.cart.title}</h1>
        </div>
        <EmptyState
          title={messages.cart.emptyTitle}
          body={messages.cart.emptyBody}
          action={
            <Link to="/catalog" className="btn btn-primary">
              {messages.common.browseCatalog}
            </Link>
          }
        />
      </main>
    )
  }

  return (
    <main className="page">
      <div className="title-row">
        <h1>{messages.cart.title}</h1>
        <span className="text-muted">{messages.cart.linesSummary(cart.lineCount)}</span>
      </div>
      <div className="table-wrap">
        <table className="table table-cart">
          <thead>
            <tr>
              <th scope="col">{messages.cart.columnProduct}</th>
              <th scope="col">{messages.cart.columnUnit}</th>
              <th scope="col">{messages.cart.columnQuantity}</th>
              <th scope="col" className="cell-num">{messages.cart.columnUnitPrice}</th>
              <th scope="col" className="cell-num">{messages.cart.columnLineTotal}</th>
              <th scope="col"><span className="sr-only">{messages.cart.columnRemove}</span></th>
            </tr>
          </thead>
          <tbody>
            {cart.lines.map((line) => (
              <CartLineRow
                key={`${line.productId}:${line.unitId}`}
                line={line}
                onQuantityChange={(quantity) => {
                  setFailure(null)
                  cart.update(line.productId, line.unitId, quantity)
                }}
                onRemove={() => {
                  setFailure(null)
                  cart.remove(line.productId, line.unitId)
                }}
              />
            ))}
          </tbody>
        </table>
      </div>
      <div className="card card-bar">
        <div className={styles.footer}>
          <Link to="/catalog" className="text-strong">{messages.cart.continueShopping}</Link>
          <p className="text-helper">{messages.cart.reviewNote}</p>
        </div>
        <div className={styles.actions}>
          <div className={styles.total}>
            <span className="text-helper">{messages.cart.orderTotal}</span>
            <span className="total-value">{cart.isValid ? formatMoney(cart.total) : '-'}</span>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!cart.isValid || isPlacing}
            aria-busy={isPlacing}
            onClick={() => void handlePlaceOrder()}
          >
            {isPlacing ? messages.cart.placingOrder : messages.cart.placeOrder}
          </button>
        </div>
      </div>
      {!cart.isValid && (
        <p role="alert" className={`field-error ${styles.blockedHint}`}>{messages.cart.fixQuantities}</p>
      )}
      {failure !== null && (
        <Notice variant="error">
          <strong>{messages.cart.placeFailedLead}</strong> {messages.cart.placeFailedDetail(failure)} {messages.cart.placeFailedBody}
        </Notice>
      )}
    </main>
  )
}
