import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { ApiError } from '../../api/problem'
import { placeOrder } from '../../api/requests'
import type { CartLine } from '../../domain/cart'
import { CartProvider } from '../../domain/CartContext'
import { CART_STORAGE_KEY, saveCart } from '../../domain/cartStorage'
import { messages } from '../../messages'
import { CartScreen } from './CartScreen'
import { OrderPlacedScreen } from './OrderPlacedScreen'

vi.mock('../../api/requests', () => ({ placeOrder: vi.fn() }))

const ORDER_ID = 'abcd1234-0000-4000-8000-000000000000'

const flour: CartLine = {
  productId: 'p1',
  unitId: 'u1',
  productName: 'Flour',
  unitName: 'Bag 25 kg',
  coefficient: '25',
  unitPrice: '10.00',
  quantity: '2',
}
const rice: CartLine = { ...flour, productId: 'p2', unitId: 'u2', productName: 'Rice', unitPrice: '1.50', quantity: '3' }

function renderCart(lines: CartLine[]) {
  localStorage.clear()
  saveCart(lines, localStorage)
  return render(
    <CartProvider storage={localStorage}>
      <MemoryRouter initialEntries={['/cart']}>
        <Routes>
          <Route path="/cart" element={<CartScreen />} />
          <Route path="/orders/placed" element={<OrderPlacedScreen />} />
        </Routes>
      </MemoryRouter>
    </CartProvider>,
  )
}

const placeButton = () => screen.getByRole('button', { name: messages.cart.placeOrder })

describe('CartScreen', () => {
  beforeEach(() => {
    vi.mocked(placeOrder).mockReset()
  })

  it('should disable placing and show the line error when a quantity is invalid', () => {
    renderCart([{ ...flour, quantity: '1.2345' }])
    expect(placeButton()).toBeDisabled()
    expect(screen.getByText(messages.validation.quantity.cartLineMaxDecimals)).toBeInTheDocument()
    expect(screen.getByText(messages.cart.fixQuantities)).toBeInTheDocument()
  })

  it('should enable placing when the quantity is edited to a valid value', async () => {
    renderCart([{ ...flour, quantity: 'abc' }])
    const input = screen.getByLabelText(messages.cart.quantityOf('Flour'))
    await userEvent.clear(input)
    await userEvent.type(input, '4')
    expect(placeButton()).toBeEnabled()
    expect(screen.queryByText(messages.cart.fixQuantities)).not.toBeInTheDocument()
    expect(screen.getByText('40.00', { selector: 'td' })).toBeInTheDocument()
  })

  it('should remove the line when remove is clicked', async () => {
    renderCart([flour, rice])
    await userEvent.click(screen.getByRole('button', { name: messages.cart.removeLine('Flour') }))
    expect(screen.queryByText('Flour')).not.toBeInTheDocument()
    expect(screen.getByText(messages.cart.linesSummary(1))).toBeInTheDocument()
  })

  it('should keep the cart and show the problem detail when placing fails', async () => {
    vi.mocked(placeOrder).mockRejectedValue(new ApiError(422, { title: 'Rejected', detail: 'Unknown client' }))
    renderCart([flour])
    await userEvent.click(placeButton())
    expect(await screen.findByRole('alert')).toHaveTextContent('Unknown client')
    expect(screen.getByLabelText(messages.cart.quantityOf('Flour'))).toHaveValue('2')
    expect(localStorage.getItem(CART_STORAGE_KEY)).not.toBeNull()
    expect(placeButton()).toBeEnabled()
  })

  it('should add a full stop after a problem detail that lacks one', async () => {
    vi.mocked(placeOrder).mockRejectedValue(new ApiError(503, { title: 'Down', detail: 'Supplier system is unavailable' }))
    renderCart([flour])
    await userEvent.click(placeButton())
    expect(await screen.findByRole('alert')).toHaveTextContent(
      `Supplier system is unavailable. ${messages.cart.placeFailedBody}`,
    )
  })

  it('should clear the failure notice when a line is edited or removed', async () => {
    vi.mocked(placeOrder).mockRejectedValue(new ApiError(422, { title: 'Rejected', detail: 'Unknown client' }))
    renderCart([flour, rice])
    await userEvent.click(placeButton())
    expect(await screen.findByText(messages.cart.placeFailedLead)).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText(messages.cart.quantityOf('Flour')), '5')
    expect(screen.queryByText(messages.cart.placeFailedLead)).not.toBeInTheDocument()

    await userEvent.click(placeButton())
    expect(await screen.findByText(messages.cart.placeFailedLead)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: messages.cart.removeLine('Rice') }))
    expect(screen.queryByText(messages.cart.placeFailedLead)).not.toBeInTheDocument()
  })

  it('should clear the cart and show the placed screen when placing succeeds', async () => {
    vi.mocked(placeOrder).mockResolvedValue({ orderId: ORDER_ID })
    renderCart([flour, rice])
    await userEvent.click(placeButton())
    await waitFor(() => expect(screen.getByRole('heading', { name: messages.orderPlaced.title })).toBeInTheDocument())
    expect(placeOrder).toHaveBeenCalledWith([
      { productId: 'p1', unitId: 'u1', quantity: '2' },
      { productId: 'p2', unitId: 'u2', quantity: '3' },
    ])
    expect(screen.getAllByText('#abcd1234').length).toBeGreaterThan(0)
    expect(screen.getByText(messages.common.linesCount(2))).toBeInTheDocument()
    expect(screen.getByText(messages.orderPlaced.totalLabel('24.50'))).toBeInTheDocument()
    expect(localStorage.getItem(CART_STORAGE_KEY)).toBeNull()
  })

  it('should show the empty state when the cart has no lines', () => {
    renderCart([])
    expect(screen.getByText(messages.cart.emptyTitle)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: messages.common.browseCatalog })).toHaveAttribute('href', '/catalog')
  })
})
