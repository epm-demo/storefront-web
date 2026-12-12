import type { ReactNode } from 'react'

interface FieldErrorProps {
  id: string
  children: ReactNode
  small?: boolean
}

export function FieldError({ id, children, small = false }: FieldErrorProps) {
  return (
    <p id={id} className={small ? 'field-error field-error-sm' : 'field-error'}>
      {children}
    </p>
  )
}
