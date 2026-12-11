import { messages } from '../messages'
import { SpinnerIcon } from './icons'
import styles from './LoadMore.module.css'

interface LoadMoreProps {
  hasMore: boolean
  loading: boolean
  error?: string
  onLoadMore: () => void
}

export function LoadMore({ hasMore, loading, error, onLoadMore }: LoadMoreProps) {
  if (!hasMore) return null
  const showError = error !== undefined && !loading
  return (
    <div className="load-more">
      <button type="button" className="btn btn-pill" disabled={loading} aria-busy={loading} onClick={onLoadMore}>
        {loading && <span className={styles.spinner}><SpinnerIcon /></span>}
        {loading ? messages.common.loading : messages.catalog.loadMore}
      </button>
      {showError && (
        <div className="notice notice-error" role="alert">
          <span>{error}</span>
          <button type="button" className="btn-link" onClick={onLoadMore}>
            {messages.common.tryAgain}
          </button>
        </div>
      )}
    </div>
  )
}
