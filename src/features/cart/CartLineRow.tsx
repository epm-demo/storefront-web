import { Link } from 'react-router-dom'
import { FieldError } from '../../components'
import { cartLineTotal, type CartLine } from '../../domain/cart'
import { formatMoney } from '../../domain/money'
import { validateQuantity, type QuantityError } from '../../domain/quantity'
import { messages } from '../../messages'

interface CartLineRowProps {
  line: CartLine
  onQuantityChange: (quantity: string) => void
  onRemove: () => void
}

function quantityErrorText(error: QuantityError): string {
  return error === 'maxDecimals'
    ? messages.validation.quantity.cartLineMaxDecimals
    : messages.validation.quantity[error]
}

export function CartLineRow({ line, onQuantityChange, onRemove }: CartLineRowProps) {
  const validation = validateQuantity(line.quantity)
  const errorId = `qty-error-${line.productId}-${line.unitId}`
  return (
    <tr>
      <th scope="row">
        <Link to={`/products/${line.productId}`}>{line.productName}</Link>
      </th>
      <td>{line.unitName}</td>
      <td className="cell-input">
        <input
          type="text"
          inputMode="decimal"
          className="input input-qty input-compact"
          aria-label={messages.cart.quantityOf(line.productName)}
          aria-invalid={!validation.ok}
          aria-describedby={validation.ok ? undefined : errorId}
          value={line.quantity}
          onChange={(event) => onQuantityChange(event.target.value)}
        />
        {!validation.ok && (
          <FieldError id={errorId} small>
            {quantityErrorText(validation.error)}
          </FieldError>
        )}
      </td>
      <td className="cell-num">{formatMoney(line.unitPrice)}</td>
      <td className="cell-num cell-strong">{validation.ok ? formatMoney(cartLineTotal(line)) : '-'}</td>
      <td className="cell-num cell-input">
        <button
          type="button"
          className="btn btn-icon"
          aria-label={messages.cart.removeLine(line.productName)}
          onClick={onRemove}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
          </svg>
        </button>
      </td>
    </tr>
  )
}
