import { useSession } from '../auth/useSession'
import { Notice } from '../components/Notice'
import { config } from '../config/config'
import { messages } from '../messages'
import { AuthScreenLayout } from './AuthScreenLayout'

export function SessionExpiredScreen() {
  const session = useSession()

  return (
    <AuthScreenLayout title={messages.common.appName} lead={messages.common.wholesaleTagline(config.supplierName)}>
      <Notice variant="waiting" role="alert">
        <strong>{messages.sessionExpired.lead}</strong> {messages.sessionExpired.body}
      </Notice>
      <button type="button" className="btn btn-primary btn-block" onClick={session.signInAgain}>
        {messages.sessionExpired.signInAgain}
      </button>
      <p className="text-helper">{messages.common.secureSignInNote}</p>
    </AuthScreenLayout>
  )
}
