import { LOGO_SRC } from '@/components/Wordmark'

export function AdminLogo() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--theme-text)' }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- admin chrome, no Next image optimizer here */}
      <img src={LOGO_SRC} alt="" width={44} height={44} />
      <div style={{ lineHeight: 1.15 }}>
        <div style={{ fontFamily: 'Georgia, serif', letterSpacing: '0.18em', fontSize: '0.85rem' }}>
          MILANO NAILS
        </div>
        <div style={{ fontSize: '0.65rem', letterSpacing: '0.22em', opacity: 0.7 }}>ADMIN</div>
      </div>
    </div>
  )
}

export function AdminIcon() {
  // eslint-disable-next-line @next/next/no-img-element -- admin chrome
  return <img src={LOGO_SRC} alt="" width={28} height={28} />
}
