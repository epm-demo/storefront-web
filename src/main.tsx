import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { createAppRouter } from './app/router'
import { AuthGate } from './auth/AuthGate'
import { CartProvider } from './domain/CartContext'
import './styles'

const router = createAppRouter()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CartProvider>
      <AuthGate>
        <RouterProvider router={router} />
      </AuthGate>
    </CartProvider>
  </StrictMode>,
)
