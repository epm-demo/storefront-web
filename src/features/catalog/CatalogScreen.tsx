import { Fragment } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { listFolders, type FolderNode, type FolderTree as FolderTreeData } from '../../api/requests'
import { EmptyState, ErrorState, LoadingState } from '../../components'
import { messages } from '../../messages'
import styles from './CatalogScreen.module.css'
import { findFolderPath } from './folderPath'
import { FolderTree } from './FolderTree'
import { ProductGrid } from './ProductGrid'
import { useAsync, type AsyncState } from './useAsync'

interface SidebarProps {
  state: AsyncState<FolderTreeData>
  selectedId: string | undefined
  path: FolderNode[]
  onRetry: () => void
}

interface ContentProps {
  folderId: string | undefined
  path: FolderNode[]
  hasNoFolders: boolean
}

function Breadcrumb({ path }: { path: FolderNode[] }) {
  return (
    <nav className="breadcrumb" aria-label={messages.catalog.breadcrumbAriaLabel}>
      {path.map((folder, index) => (
        <Fragment key={folder.id}>
          {index > 0 && <span aria-hidden="true">{messages.common.breadcrumbSeparator}</span>}
          {index < path.length - 1 ? (
            <Link to={`/catalog/${folder.id}`}>{folder.name}</Link>
          ) : (
            <span className={styles.currentFolder} aria-current="page">
              {folder.name}
            </span>
          )}
        </Fragment>
      ))}
    </nav>
  )
}

function Sidebar({ state, selectedId, path, onRetry }: SidebarProps) {
  if (state.status === 'loading') {
    return <LoadingState label={messages.states.lists.foldersLoading} variant="tree" />
  }
  if (state.status === 'error') {
    return (
      <ErrorState
        title={messages.states.lists.foldersErrorTitle}
        body={messages.states.lists.foldersErrorBody}
        onRetry={onRetry}
      />
    )
  }
  return (
    <FolderTree
      folders={state.data.folders}
      selectedId={selectedId}
      selectedPathIds={new Set(path.map((folder) => folder.id))}
    />
  )
}

function Content({ folderId, path, hasNoFolders }: ContentProps) {
  if (hasNoFolders) {
    return (
      <EmptyState
        title={messages.states.lists.productsEmptyTitle}
        body={messages.states.lists.productsEmptyBody}
      />
    )
  }
  if (folderId === undefined) {
    return <LoadingState label={messages.states.lists.productsLoading} variant="cards" />
  }
  const current = path[path.length - 1]
  return (
    <>
      {current !== undefined && (
        <div className={styles.heading}>
          <Breadcrumb path={path} />
          <h1 className={styles.title}>{current.name}</h1>
        </div>
      )}
      <ProductGrid key={folderId} folderId={folderId} />
    </>
  )
}

export function CatalogScreen() {
  const { folderId } = useParams()
  const { state, reload } = useAsync(listFolders)
  const tree = state.status === 'success' ? state.data : undefined
  const firstFolder = tree?.folders[0]

  if (folderId === undefined && firstFolder !== undefined) {
    return <Navigate to={`/catalog/${firstFolder.id}`} replace />
  }

  const path = tree !== undefined && folderId !== undefined ? findFolderPath(tree, folderId) : []
  return (
    <div className="catalog-layout">
      <aside className="catalog-sidebar">
        <h2 className="sidebar-title">{messages.catalog.sidebarTitle}</h2>
        <Sidebar state={state} selectedId={folderId} path={path} onRetry={reload} />
      </aside>
      <main className="catalog-content">
        <Content folderId={folderId} path={path} hasNoFolders={tree !== undefined && firstFolder === undefined} />
      </main>
    </div>
  )
}
