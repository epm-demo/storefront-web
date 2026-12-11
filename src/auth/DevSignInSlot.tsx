import { lazy, Suspense } from 'react'

const DevSignIn = import.meta.env.DEV ? lazy(() => import('./dev/DevSignIn')) : null

export function DevSignInSlot() {
  if (DevSignIn === null) return null
  return (
    <Suspense fallback={null}>
      <DevSignIn />
    </Suspense>
  )
}
