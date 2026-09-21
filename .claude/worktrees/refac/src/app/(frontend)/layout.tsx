import { MotionProvider } from '@/components/motion/MotionProvider'
import { SiteShell } from '@/components/SiteShell'

export default function FrontendLayout({ children }: { children: React.ReactNode }) {
  return (
    <MotionProvider>
      <SiteShell>{children}</SiteShell>
    </MotionProvider>
  )
}
