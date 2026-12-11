import { useSession } from '../auth/useSession'
import { messages } from '../messages'
import { AuthScreenLayout } from './AuthScreenLayout'

export function UnknownClientScreen() {
  const session = useSession()

  return (
    <AuthScreenLayout title={messages.unknownClient.title} lead={messages.unknownClient.body}>
      <button type="button" className="btn btn-secondary btn-block" onClick={session.signOut}>
        {messages.header.signOut}
      </button>
    </AuthScreenLayout>
  )
}
