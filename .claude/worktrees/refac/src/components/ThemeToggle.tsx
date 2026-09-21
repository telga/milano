'use client'

import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'

import { applyTheme, clearStoredTheme, getSystemTheme, type Theme } from '@/lib/theme'
import { cn } from '@/lib/utils'

type ThemeToggleProps = {
  className?: string
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const [theme, setTheme] = useState<Theme>('light')
  const [mounted, setMounted] = useState(false)
  const [override, setOverride] = useState(false)

  useEffect(() => {
    clearStoredTheme()
    const next = getSystemTheme()
    setTheme(next)
    applyTheme(next)
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => {
      if (override) return
      const next = getSystemTheme()
      setTheme(next)
      applyTheme(next)
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [mounted, override])

  const toggle = () => {
    if (!mounted) return
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    setOverride(true)
    setTheme(next)
    applyTheme(next)
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={!mounted}
      data-theme-ready={mounted ? 'true' : 'false'}
      className={cn(
        'inline-flex h-11 w-11 items-center justify-center border border-border text-foreground transition-colors hover:border-gold-ink hover:text-gold-ink-hover disabled:opacity-60',
        className,
      )}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
    >
      {mounted && theme === 'dark' ? (
        <Sun className="h-4 w-4" aria-hidden />
      ) : (
        <Moon className="h-4 w-4" aria-hidden />
      )}
    </button>
  )
}
