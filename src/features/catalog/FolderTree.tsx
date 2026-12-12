import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { FolderNode } from '../../api/requests'
import { messages } from '../../messages'
import styles from './CatalogScreen.module.css'

const BASE_INDENT_PX = 12
const LEVEL_INDENT_PX = 18
const MAX_INDENT_LEVEL = 7

interface FolderTreeProps {
  folders: FolderNode[]
  selectedId: string | undefined
  selectedPathIds: ReadonlySet<string>
}

interface TreeBranchProps extends FolderTreeProps {
  level: number
  isOpen: (id: string) => boolean
  onToggle: (id: string) => void
}

function Chevron({ isOpen }: { isOpen: boolean }) {
  const path = isOpen ? 'M2 3.5l3 3 3-3' : 'M3.5 2l3 3-3 3'
  return (
    <svg width="12" height="12" viewBox="0 0 10 10" aria-hidden="true">
      <path d={path} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

function TreeBranch({ folders, selectedId, selectedPathIds, level, isOpen, onToggle }: TreeBranchProps) {
  const paddingLeft = BASE_INDENT_PX + LEVEL_INDENT_PX * Math.min(level, MAX_INDENT_LEVEL)
  return (
    <>
      {folders.map((folder) => {
        const hasChildren = folder.children.length > 0
        const isSelected = folder.id === selectedId
        const isExpanded = hasChildren && isOpen(folder.id)
        return (
          <div key={folder.id}>
            <div className={isSelected ? 'tree-row is-selected' : 'tree-row'} style={{ paddingLeft }}>
              {hasChildren ? (
                <button
                  type="button"
                  className={styles.toggle}
                  aria-expanded={isExpanded}
                  aria-label={folder.name}
                  onClick={() => onToggle(folder.id)}
                >
                  <span className="tree-chevron">
                    <Chevron isOpen={isExpanded} />
                  </span>
                </button>
              ) : (
                <span className={styles.togglePlaceholder} />
              )}
              <Link
                to={`/catalog/${folder.id}`}
                className={styles.rowLink}
                title={folder.name}
                aria-current={isSelected ? 'true' : undefined}
              >
                <span className="ellipsis">{folder.name}</span>
              </Link>
            </div>
            {isExpanded && (
              <TreeBranch
                folders={folder.children}
                selectedId={selectedId}
                selectedPathIds={selectedPathIds}
                level={level + 1}
                isOpen={isOpen}
                onToggle={onToggle}
              />
            )}
          </div>
        )
      })}
    </>
  )
}

export function FolderTree({ folders, selectedId, selectedPathIds }: FolderTreeProps) {
  const [toggled, setToggled] = useState<Record<string, boolean>>({})
  const isOpen = (id: string) => toggled[id] ?? selectedPathIds.has(id)
  const toggle = (id: string) => setToggled((current) => ({ ...current, [id]: !isOpen(id) }))

  return (
    <nav className={styles.treeList} aria-label={messages.catalog.foldersAriaLabel}>
      <TreeBranch
        folders={folders}
        selectedId={selectedId}
        selectedPathIds={selectedPathIds}
        level={0}
        isOpen={isOpen}
        onToggle={toggle}
      />
    </nav>
  )
}
