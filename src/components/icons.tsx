import type { ReactNode } from 'react'

interface IconProps {
  size?: number
}

function StrokeIcon({ size = 18, strokeWidth = 1.8, children }: IconProps & { strokeWidth?: number; children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export function ClockIcon({ size = 18, strokeWidth = 2 }: IconProps & { strokeWidth?: number }) {
  return (
    <StrokeIcon size={size} strokeWidth={strokeWidth}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </StrokeIcon>
  )
}

export function MailIcon({ size = 18 }: IconProps) {
  return (
    <StrokeIcon size={size}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </StrokeIcon>
  )
}

export function CheckIcon({ size = 18, strokeWidth = 2 }: IconProps & { strokeWidth?: number }) {
  return (
    <StrokeIcon size={size} strokeWidth={strokeWidth}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </StrokeIcon>
  )
}

export function CrossIcon({ size = 18, strokeWidth = 2 }: IconProps & { strokeWidth?: number }) {
  return (
    <StrokeIcon size={size} strokeWidth={strokeWidth}>
      <path d="M6 6l12 12M18 6L6 18" />
    </StrokeIcon>
  )
}

export function WarningIcon({ size = 18 }: IconProps) {
  return (
    <StrokeIcon size={size}>
      <path d="M12 3l9.5 17h-19z" />
      <path d="M12 10v4M12 17h.01" />
    </StrokeIcon>
  )
}

export function InfoIcon({ size = 18 }: IconProps) {
  return (
    <StrokeIcon size={size}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </StrokeIcon>
  )
}

export function InboxIcon({ size = 22 }: IconProps) {
  return (
    <StrokeIcon size={size}>
      <path d="M3 13l3-8h12l3 8v6H3z" />
      <path d="M3 13h5l1 3h6l1-3h5" />
    </StrokeIcon>
  )
}

export function CartIcon({ size = 18 }: IconProps) {
  return (
    <StrokeIcon size={size}>
      <circle cx="9" cy="20" r="1.5" />
      <circle cx="18" cy="20" r="1.5" />
      <path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.6L21 7H6" />
    </StrokeIcon>
  )
}

export function SpinnerIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="var(--color-border-button)" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="var(--color-accent)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export function LogoMark({ size = 28 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <rect x="1" y="1" width="26" height="26" rx="8" fill="var(--color-accent)" />
      <path d="M8 10h12M8 14h12M8 18h8" stroke="var(--color-bg)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
