import { Fragment, useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProduct, listFolders, type FolderNode, type Product } from '../../api/requests'
import { isNotFound } from '../../api/problem'
import { EmptyState, ErrorState, FieldError, LoadingState, Notice } from '../../components'
import { formatMoney } from '../../domain/money'
import { messages } from '../../messages'
import { findFolderPath } from './folderPath'
import { QuantityField } from './QuantityField'
import styles from './ProductScreen.module.css'
import { UnitOptions } from './UnitOptions'
import { useAsync } from './useAsync'
import { useBuyForm } from './useBuyForm'

const QUANTITY_HELP_ID = 'qty-help'

function folderLink(folder: FolderNode) {
  return `/catalog/${folder.id}`
}

function Breadcrumb({ path }: { path: FolderNode[] }) {
  return (
    <nav className="breadcrumb" aria-label={messages.catalog.breadcrumbAriaLabel}>
      <Link to="/catalog">{messages.product.breadcrumbCatalog}</Link>
      {path.map((folder, index) => (
        <Fragment key={folder.id}>
          <span aria-hidden="true">{messages.common.breadcrumbSeparator}</span>
          <Link to={folderLink(folder)} className={index === path.length - 1 ? styles.currentFolder : undefined}>
            {folder.name}
          </Link>
        </Fragment>
      ))}
    </nav>
  )
}

function FolderLine({ path }: { path: FolderNode[] }) {
  const last = path[path.length - 1]
  if (last === undefined) return null
  return (
    <p className={`${styles.folderLine} text-muted`}>
      {messages.product.inFolderPrefix}{' '}
      <Link to={folderLink(last)}>{path.map((folder) => folder.name).join(' / ')}</Link>
    </p>
  )
}

function BuyPanel({ product }: { product: Product }) {
  const buy = useBuyForm(product)
  if (buy.unit === undefined) return null

  return (
    <section className="card product-buy" aria-label={messages.product.addToCartAriaLabel}>
      <div className="unit-options">
        <span className="eyebrow">{messages.product.buyAs}</span>
        <UnitOptions units={product.units} selectedUnitId={buy.unit.unitId} onSelect={buy.selectUnit} large />
      </div>
      <div className={styles.quantityRow}>
        <QuantityField
          value={buy.quantity}
          onChange={buy.changeQuantity}
          isInvalid={buy.quantityError !== undefined}
          describedBy={QUANTITY_HELP_ID}
          large
        />
        <div className="line-total">
          <span className="eyebrow">{messages.product.lineTotal}</span>
          <span className="line-total-value">
            {buy.lineTotal === undefined ? messages.product.lineTotalUnavailable : formatMoney(buy.lineTotal)}
          </span>
        </div>
      </div>
      {buy.quantityError === undefined ? (
        <p id={QUANTITY_HELP_ID} className={`field-helper ${styles.formMessage}`}>
          {messages.product.quantityHelper}
        </p>
      ) : (
        <FieldError id={QUANTITY_HELP_ID}>{messages.validation.quantity[buy.quantityError]}</FieldError>
      )}
      <button type="button" className="btn btn-primary btn-block" disabled={!buy.canAdd} onClick={buy.add}>
        {messages.product.addToCart}
      </button>
      {buy.isCartFull && <Notice variant="waiting" role="note">{messages.states.forms.cartFull}</Notice>}
      {buy.isAdded && (
        <Notice variant="success">
          {messages.product.addedToCart} <Link to="/cart">{messages.product.viewCart}</Link>
        </Notice>
      )}
    </section>
  )
}

function ProductDetails({ product, path }: { product: Product; path: FolderNode[] }) {
  return (
    <>
      <Breadcrumb path={path} />
      <div className="product-layout">
        <section className="product-info">
          <h1 className={styles.title}>{product.name}</h1>
          <FolderLine path={path} />
          <p className="text-lead">{product.description}</p>
        </section>
        <BuyPanel product={product} />
      </div>
    </>
  )
}

function ProductBody({ productId }: { productId: string }) {
  const loadProduct = useCallback(() => getProduct(productId), [productId])
  const product = useAsync(loadProduct)
  const tree = useAsync(listFolders)

  if (product.state.status === 'loading') {
    return <LoadingState label={messages.common.loading} variant="cards" rows={1} />
  }
  if (product.state.status === 'error') {
    if (isNotFound(product.state.error)) {
      return (
        <EmptyState
          title={messages.product.notFoundTitle}
          body={messages.product.notFoundBody}
          action={<Link to="/catalog" className="btn btn-secondary btn-compact">{messages.common.backToCatalog}</Link>}
        />
      )
    }
    return (
      <ErrorState
        title={messages.product.loadErrorTitle}
        body={messages.product.loadErrorBody}
        onRetry={product.reload}
      />
    )
  }
  const loaded = product.state.data
  const path = tree.state.status === 'success' ? findFolderPath(tree.state.data, loaded.folderId) : []
  return <ProductDetails product={loaded} path={path} />
}

export function ProductScreen() {
  const { productId } = useParams()
  return (
    <main className="page">
      {productId !== undefined && <ProductBody key={productId} productId={productId} />}
    </main>
  )
}
