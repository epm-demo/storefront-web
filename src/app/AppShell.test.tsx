import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { CartProvider } from '../domain/CartContext'
import type { CartLine } from '../domain/cart'
import { saveCart } from '../domain/cartStorage'
import { AppShell } from './AppShell'

const signOut = vi.fn()

vi.mock('../auth/useSession', () => ({
  useSession: () => ({
    status: 'authenticated',
    email: 'buyer@example.com',
    isDev: false,
    signIn: vi.fn(),
    signOut,
    signInAgain: vi.fn(),
  }),
}))

function lineFor(productId: string): CartLine {
  return {
    productId,
    unitId: 'u1',
    productName: 'Flour',
    unitName: 'kg',
    coefficient: '1',
    unitPrice: '10.00',
    quantity: '1',
  }
}

function renderShell(path = '/catalog') {
  return render(
    <CartProvider storage={localStorage}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/catalog" element={<p>Catalog page</p>} />
<Route path="/products/:id" element={<p>Product page</p>} />
            <Route path="/orders" element={<p>Orders page</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </CartProvider>,
  )
}

beforeEach(() => {
  localStorage.clear()
  signOut.mockClear()
})

describe('AppShell', () => {
  it('should hide the cart badge when the cart is empty', () => {
    renderShell()
    expect(screen.getByRole('link', { name: 'Cart, empty' })).toBeInTheDocument()
    expect(screen.queryByText('0')).not.toBeInTheDocument()
  })

  it('should show the line count in the cart link when the cart has lines', () => {
    saveCart([lineFor('p1'), lineFor('p2'), lineFor('p3')], localStorage)
    renderShell()
    const cartLink = screen.getByRole('link', { name: 'Cart, 3 lines' })
    expect(cartLink).toHaveTextContent('3')
    expect(cartLink).toHaveAttribute('href', '/cart')
  })

  it('should call signOut when Sign out is clicked', async () => {
    renderShell()
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(signOut).toHaveBeenCalledOnce()
  })

  it('should show the email and the routed page when signed in', () => {
    renderShell()
    expect(screen.getByText('buyer@example.com')).toBeInTheDocument()
    expect(screen.getByText('Catalog page')).toBeInTheDocument()
  })

  it('should mark the current nav link when on that route', () => {
    renderShell('/orders')
    expect(screen.getByRole('link', { name: 'Orders' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Catalog' })).not.toHaveAttribute('aria-current')
  })

  it('should mark Catalog as current when on a product route', () => {
    renderShell('/products/p1')
    expect(screen.getByRole('link', { name: 'Catalog' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Orders' })).not.toHaveAttribute('aria-current')
  })
})
