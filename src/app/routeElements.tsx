import { Navigate, Outlet } from 'react-router-dom'
import { useSession } from '../auth/useSession'
import { LoadingState } from '../components'
import { messages } from '../messages'
import { ConfigErrorScreen } from './ConfigErrorScreen'
import { SessionExpiredScreen } from './SessionExpiredScreen'
import { SignInScreen } from './SignInScreen'
import { UnknownClientScreen } from './UnknownClientScreen'

export const CATALOG_PATH = '/catalog'
export const SIGN_IN_PATH = '/signin'
export const CALLBACK_PATH = '/callback'

export function SignInRoute() {
  const { status } = useSession()
  return status === 'authenticated' ? <Navigate to={CATALOG_PATH} replace /> : <SignInScreen />
}

export function CallbackRoute() {
  const { status } = useSession()
  if (status === 'loading') return <LoadingState label={messages.common.loading} />
  return <Navigate to={status === 'anonymous' ? SIGN_IN_PATH : CATALOG_PATH} replace />
}

export function ProtectedRoute() {
  const { status } = useSession()
  switch (status) {
    case 'loading':
      return <LoadingState label={messages.common.loading} />
    case 'anonymous':
      return <Navigate to={SIGN_IN_PATH} replace />
    case 'expired':
      return <SessionExpiredScreen />
    case 'unknownClient':
      return <UnknownClientScreen />
    case 'configError':
      return <ConfigErrorScreen />
    case 'authenticated':
      return <Outlet />
  }
}
