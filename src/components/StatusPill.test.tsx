import { render, screen } from '@testing-library/react'
import type { OrderStatus } from '../api/requests'
import { StatusPill } from './StatusPill'

describe('StatusPill', () => {
  it.each<[OrderStatus, string]>([
    ['PENDING', 'Pending'],
    ['ACCEPTED', 'Accepted'],
    ['REJECTED', 'Rejected'],
  ])('should show the word for %s when rendered', (status, word) => {
    render(<StatusPill status={status} />)
    expect(screen.getByText(word)).toBeInTheDocument()
  })

  it('should add the large modifier when large is set', () => {
    render(<StatusPill status="PENDING" large />)
    expect(screen.getByText('Pending')).toHaveClass('status-pill-lg', 'status-pending')
  })
})
