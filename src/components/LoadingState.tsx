import type { CSSProperties } from 'react'
import styles from './LoadingState.module.css'

export type LoadingVariant = 'tree' | 'cards' | 'table'

interface LoadingStateProps {
  label: string
  variant?: LoadingVariant
  rows?: number
}

const BAR_WIDTHS = [55, 40, 62, 48, 58, 44, 50]
const TREE_INDENTS = [0, 0, 0, 1, 1, 2, 0]
const TREE_INDENT_PX = 18
const DEFAULT_ROWS: Record<LoadingVariant, number> = { tree: 7, cards: 2, table: 5 }

function barWidth(index: number): CSSProperties {
  return { width: `${BAR_WIDTHS[index % BAR_WIDTHS.length]}%` }
}

function TreeRow({ index }: { index: number }) {
  const indent = (TREE_INDENTS[index % TREE_INDENTS.length] ?? 0) * TREE_INDENT_PX
  return (
    <div className={styles.treeRow} style={{ paddingLeft: indent }}>
      <span className={`skeleton ${styles.chevron}`} />
      <span className="skeleton" style={barWidth(index)} />
    </div>
  )
}

function CardRow() {
  return (
    <div className={styles.card}>
      <span className="skeleton skeleton-title" style={{ width: '70%' }} />
      <span className="skeleton" style={{ width: '95%' }} />
      <span className="skeleton" style={{ width: '60%' }} />
      <span className="skeleton skeleton-lg" />
      <span className="skeleton skeleton-lg" />
    </div>
  )
}

function TableRow() {
  return (
    <div className={styles.tableRow}>
      <span className="skeleton" style={{ width: '16%' }} />
      <span className="skeleton" style={{ width: '26%' }} />
      <span className="skeleton skeleton-title" style={{ width: '18%' }} />
      <span className="skeleton" style={{ width: '14%', marginLeft: 'auto' }} />
    </div>
  )
}

function renderRow(variant: LoadingVariant, index: number) {
  if (variant === 'tree') return <TreeRow key={index} index={index} />
  if (variant === 'cards') return <CardRow key={index} />
  return <TableRow key={index} />
}

export function LoadingState({ label, variant = 'table', rows = DEFAULT_ROWS[variant] }: LoadingStateProps) {
  return (
    <div className={`card ${styles.panel} ${variant === 'cards' ? styles.cards : ''}`} role="status">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, index) => renderRow(variant, index))}
    </div>
  )
}
