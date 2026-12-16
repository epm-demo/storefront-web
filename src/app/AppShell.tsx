import { Link, Outlet, matchPath, useLocation } from 'react-router-dom'
import { useSession } from '../auth/useSession'
import { CartIcon, LogoMark } from '../components/icons'
import { config } from '../config/config'
import { useCart } from '../domain/useCart'
import { messages } from '../messages'
import styles from './AppShell.module.css'

const NAV_ITEMS = [
  { to: '/catalog', activePaths: ['/catalog/*', '/products/*'], label: messages.header.navCatalog },
  { to: '/orders', activePaths: ['/orders/*'], label: messages.header.navOrders },
  { to: '/reports', activePaths: ['/reports/*'], label: messages.header.navReports },
  { to: '/notifications', activePaths: ['/notifications'], label: messages.header.navNotifications },
]

export function AppShell() {
  const session = useSession()
  const { lineCount } = useCart()
  const { pathname } = useLocation()
  const cartLabel = lineCount > 0 ? messages.header.cartBadgeLabel(lineCount) : messages.header.cartEmptyLabel

  return (
    <>
      <header className="app-header">
        <Link to="/catalog" className="brand" aria-label={messages.header.brandAriaLabel}>
          <LogoMark />
          <span className="brand-text">
            <span className="brand-name">{messages.common.appName}</span>
            <span className="brand-sub">{config.supplierName}</span>
          </span>
        </Link>
        <nav className="main-nav" aria-label={messages.header.mainNavAriaLabel}>
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="nav-pill"
              aria-current={item.activePaths.some((path) => matchPath(path, pathname)) ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <span className="header-user" title={session.email}>
            {session.email}
          </span>
          <Link to="/cart" className="cart-link" aria-label={cartLabel}>
            <CartIcon />
            <span aria-hidden="true">{messages.header.cart}</span>
            {lineCount > 0 && (
              <span className="cart-badge" aria-hidden="true">
                {lineCount}
              </span>
            )}
          </Link>
          <button type="button" className="sign-out" onClick={session.signOut}>
            {messages.header.signOut}
          </button>
        </div>
      </header>
      <div className={styles.content}>
        <Outlet />
      </div>
    </>
  )
}
