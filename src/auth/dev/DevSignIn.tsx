import { useId, useState, type FormEvent } from 'react'
import { messages } from '../../messages'
import { useDevSession } from '../sessionContext'
import { mintDevToken } from './devToken'

const DEV_SIGN_IN_MARKER = 'larder-dev-sign-in'

export default function DevSignIn() {
  const devSession = useDevSession()
  const [sub, setSub] = useState('')
  const subInputId = useId()
  const isSubBlank = sub.trim() === ''

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!isSubBlank) devSession.start(mintDevToken(sub))
  }

  return (
    <form className="stack-sm" data-testid={DEV_SIGN_IN_MARKER} onSubmit={handleSubmit}>
      <h2>{messages.devSignIn.heading}</h2>
      <label className="field" htmlFor={subInputId}>
        {messages.devSignIn.cognitoSubLabel}
        <input
          id={subInputId}
          className="input"
          value={sub}
          onChange={(event) => setSub(event.target.value)}
          autoComplete="off"
          spellCheck={false}
          required
        />
      </label>
      <p className="text-helper">{messages.devSignIn.helper}</p>
      <button type="submit" className="btn btn-secondary btn-block" disabled={isSubBlank}>
        {messages.devSignIn.submit}
      </button>
    </form>
  )
}
