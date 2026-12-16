import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom'
import { CartScreen, OrderPlacedScreen } from '../features/cart'
import { CatalogScreen, ProductScreen } from '../features/catalog'
import { NotificationsScreen } from '../features/notifications'
import { OrderDetailsScreen, OrdersScreen } from '../features/orders'
import { ReportScreen, ReportSentScreen } from '../features/reports'
import { AppShell } from './AppShell'
import { SessionExpiredScreen } from './SessionExpiredScreen'
import { CALLBACK_PATH, CallbackRoute, CATALOG_PATH, ProtectedRoute, SIGN_IN_PATH, SignInRoute } from './routeElements'

export const routes: RouteObject[] = [
  { path: SIGN_IN_PATH, element: <SignInRoute /> },
  { path: CALLBACK_PATH, element: <CallbackRoute /> },
  { path: '/session-expired', element: <SessionExpiredScreen /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: '/', element: <Navigate to={CATALOG_PATH} replace /> },
          { path: '/catalog', element: <CatalogScreen /> },
          { path: '/catalog/:folderId', element: <CatalogScreen /> },
          { path: '/products/:productId', element: <ProductScreen /> },
          { path: '/cart', element: <CartScreen /> },
          { path: '/orders/placed', element: <OrderPlacedScreen /> },
          { path: '/orders', element: <OrdersScreen /> },
          { path: '/orders/:orderId', element: <OrderDetailsScreen /> },
          { path: '/reports', element: <ReportScreen /> },
          { path: '/reports/sent', element: <ReportSentScreen /> },
          { path: '/notifications', element: <NotificationsScreen /> },
          { path: '*', element: <Navigate to={CATALOG_PATH} replace /> },
        ],
      },
    ],
  },
]

export function createAppRouter() {
  return createBrowserRouter(routes)
}
