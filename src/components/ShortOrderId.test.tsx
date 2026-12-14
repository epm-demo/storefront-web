import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ShortOrderId } from './ShortOrderId'

const ORDER_ID = '0f8fad5b-d9cb-469f-a165-70867728950e'
const SHORT_ID = '#7728950e'

describe('ShortOrderId', () => {
  it('should show a hash and the last 8 characters when rendered', () => {
    render(<ShortOrderId orderId={ORDER_ID} />)
    expect(screen.getByText(SHORT_ID)).toBeInTheDocument()
  })

  it('should set the full id as title when rendered', () => {
    render(<ShortOrderId orderId={ORDER_ID} />)
    expect(screen.getByText(SHORT_ID)).toHaveAttribute('title', ORDER_ID)
  })

  it('should render a link when a target is given', () => {
    render(
      <MemoryRouter>
        <ShortOrderId orderId={ORDER_ID} to={`/orders/${ORDER_ID}`} />
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: SHORT_ID })).toHaveAttribute('href', `/orders/${ORDER_ID}`)
  })
})
