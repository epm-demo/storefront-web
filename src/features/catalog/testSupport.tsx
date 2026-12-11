import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import type { Product } from '../../api/requests'
import { CartProvider } from '../../domain/CartContext'

export function makeProduct(id: string, overrides: Partial<Product> = {}): Product {
  return {
    id,
    name: `Product ${id}`,
    description: `About ${id}`,
    folderId: 'f1',
    units: [
      { unitId: `${id}-kg`, name: 'Per kg', coefficient: '1', base: true, unitPrice: '1040.00' },
      { unitId: `${id}-bag`, name: 'Bag 5 kg', coefficient: '5', base: false, unitPrice: '4950.00' },
    ],
    ...overrides,
  }
}

export function renderRoute(element: ReactElement, path: string, url: string) {
  localStorage.clear()
  return render(
    <CartProvider storage={localStorage}>
      <MemoryRouter initialEntries={[url]}>
        <Routes>
          <Route path={path} element={element} />
        </Routes>
      </MemoryRouter>
    </CartProvider>,
  )
}
