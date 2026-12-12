import type { ReactNode } from 'react'
import { LogoMark } from '../components/icons'
import { config } from '../config/config'
import { messages } from '../messages'

interface AuthScreenLayoutProps {
  title: string
  lead: string
  children?: ReactNode
}

export function AuthScreenLayout({ title, lead, children }: AuthScreenLayoutProps) {
  return (
    <>
      <main className="page-center page-center-middle">
        <div className="card-hero card-narrow">
          <LogoMark size={56} />
          <div className="stack-sm">
            <h1>{title}</h1>
            <p className="text-muted">{lead}</p>
          </div>
          {children}
        </div>
      </main>
      <footer className="page-footer">{messages.common.footer(config.supplierName)}</footer>
    </>
  )
}
