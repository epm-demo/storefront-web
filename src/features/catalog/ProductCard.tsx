import { Link } from 'react-router-dom'
import type { Product } from '../../api/requests'
import { FieldError, Notice } from '../../components'
import { messages } from '../../messages'
import { QuantityField } from './QuantityField'
import { UnitOptions } from './UnitOptions'
import { useBuyForm } from './useBuyForm'

const ADDED_CONFIRMATION_MS = 3000

export function ProductCard({ product }: { product: Product }) {
  const buy = useBuyForm(product, ADDED_CONFIRMATION_MS)
  const errorId = `quantity-error-${product.id}`

  return (
    <article className="card product-card">
      <div>
        <h3 className="product-card-name">
          <Link to={`/products/${product.id}`}>{product.name}</Link>
        </h3>
        <p className="text-secondary text-muted">{product.description}</p>
      </div>
      {buy.unit !== undefined && (
        <>
          <UnitOptions units={product.units} selectedUnitId={buy.unit.unitId} onSelect={buy.selectUnit} />
          <div className="product-card-actions">
            <QuantityField
              value={buy.quantity}
              onChange={buy.changeQuantity}
              isInvalid={buy.quantityError !== undefined}
              describedBy={errorId}
            />
            <button type="button" className="btn btn-primary" disabled={!buy.canAdd} onClick={buy.add}>
              {messages.catalog.addToCart}
            </button>
          </div>
          {buy.quantityError !== undefined && (
            <FieldError id={errorId}>{messages.validation.quantity[buy.quantityError]}</FieldError>
          )}
          {buy.isCartFull && <Notice variant="waiting" role="note">{messages.states.forms.cartFull}</Notice>}
          <div className="product-card-confirmation">
            {buy.isAdded && <Notice variant="success">{messages.product.addedToCart}</Notice>}
          </div>
        </>
      )}
    </article>
  )
}
