import { messages } from '../messages'
import { AuthScreenLayout } from './AuthScreenLayout'

export function ConfigErrorScreen() {
  return <AuthScreenLayout title={messages.configError.title} lead={messages.configError.body} />
}
