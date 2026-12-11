import { useCallback, useState } from 'react'
import { listFolderProducts, type Product, type ProductPage } from '../../api/requests'
import { EmptyState, ErrorState, LoadingState, LoadMore } from '../../components'
import { messages } from '../../messages'
import { ProductCard } from './ProductCard'
import { useAsync } from './useAsync'

function PagedProducts({ folderId, firstPage }: { folderId: string; firstPage: ProductPage }) {
  const [items, setItems] = useState<Product[]>(firstPage.items)
  const [nextCursor, setNextCursor] = useState(firstPage.nextCursor)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [hasMoreError, setHasMoreError] = useState(false)

  async function loadMore() {
    if (nextCursor === undefined) return
    setIsLoadingMore(true)
    setHasMoreError(false)
    try {
      const page = await listFolderProducts(folderId, nextCursor)
      setItems((current) => [...current, ...page.items])
      setNextCursor(page.nextCursor)
    } catch {
      setHasMoreError(true)
    } finally {
      setIsLoadingMore(false)
    }
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title={messages.states.lists.productsEmptyTitle}
        body={messages.states.lists.productsEmptyBody}
      />
    )
  }

  return (
    <>
      <div className="product-grid">
        {items.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      <LoadMore
        hasMore={nextCursor !== undefined}
        loading={isLoadingMore}
        error={hasMoreError ? messages.states.lists.loadMoreProductsError : undefined}
        onLoadMore={() => void loadMore()}
      />
    </>
  )
}

export function ProductGrid({ folderId }: { folderId: string }) {
  const loadFirstPage = useCallback(() => listFolderProducts(folderId), [folderId])
  const { state, reload } = useAsync(loadFirstPage)

  if (state.status === 'loading') {
    return <LoadingState label={messages.states.lists.productsLoading} variant="cards" />
  }
  if (state.status === 'error') {
    return (
      <ErrorState
        title={messages.states.lists.productsErrorTitle}
        body={messages.states.lists.productsErrorBody}
        onRetry={reload}
      />
    )
  }
  return <PagedProducts key={folderId} folderId={folderId} firstPage={state.data} />
}
