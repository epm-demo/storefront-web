import { useSession } from '../auth/useSession'
import { DevSignInSlot } from '../auth/DevSignInSlot'
import { config, isOidcConfigured } from '../config/config'
import { messages } from '../messages'
import { AuthScreenLayout } from './AuthScreenLayout'

export function SignInScreen() {
  const session = useSession()
  const isOidcUnavailable = session.isDev && !isOidcConfigured(config)

  return (
    <AuthScreenLayout title={messages.common.appName} lead={messages.common.wholesaleTagline(config.supplierName)}>
      <button type="button" className="btn btn-primary btn-block" disabled={isOidcUnavailable} onClick={session.signIn}>
        {messages.signIn.signIn}
      </button>
      <p className="text-helper">{messages.common.secureSignInNote}</p>
      <DevSignInSlot />
    </AuthScreenLayout>
  )
}
