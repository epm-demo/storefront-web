import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ShortOrderId } from './ShortOrderId'

const ORDER_ID = '0f8fad5b-d9cb-469f-a165-70867728950e'

describe('ShortOrderId', () => {
  it('should show a hash and the first 8 characters when rendered', () => {
    render(<ShortOrderId orderId={ORDER_ID} />)
    expect(screen.getByText('#0f8fad5b')).toBeInTheDocument()
  })

  it('should set the full id as title when rendered', () => {
    render(<ShortOrderId orderId={ORDER_ID} />)
    expect(screen.getByText('#0f8fad5b')).toHaveAttribute('title', ORDER_ID)
  })

  it('should render a link when a target is given', () => {
    render(
      <MemoryRouter>
        <ShortOrderId orderId={ORDER_ID} to={`/orders/${ORDER_ID}`} />
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: '#0f8fad5b' })).toHaveAttribute('href', `/orders/${ORDER_ID}`)
  })
})
