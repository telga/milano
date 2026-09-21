import type { ButtonHTMLAttributes } from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const buttonVariants = cva(
  // 13px with light tracking, not 11px at 0.22em: wide tracking on small
  // uppercase is what cost the old labels their legibility. Every size clears
  // 44px so a button is a valid touch target at any variant.
  'inline-flex items-center justify-center whitespace-nowrap text-[13px] font-medium uppercase tracking-[0.08em] transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100',
  {
    variants: {
      variant: {
        default: 'bg-gold-ink text-background hover:bg-gold-ink-hover',
        outline:
          'border border-gold-ink bg-transparent text-gold-ink hover:bg-gold-ink hover:text-background',
        ghost: 'text-foreground hover:text-gold-ink-hover',
        slate: 'bg-foreground text-background hover:bg-foreground/90',
      },
      size: {
        default: 'h-11 px-8 py-2',
        sm: 'h-11 px-5',
        lg: 'h-12 px-10 text-[14px]',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button'
  return <Comp className={cn(buttonVariants({ variant, size, className }))} {...props} />
}

export { buttonVariants }
