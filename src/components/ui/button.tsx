import type { ButtonHTMLAttributes } from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

/**
 * Pill buttons (see `.btn` in globals.css). "default" is the solid house
 * bronze (gold in dark mode), "outline" a hairline pill, "utility" the round
 * header controls.
 */
const buttonVariants = cva('btn', {
  variants: {
    variant: {
      default: 'btn-primary',
      outline: 'btn-outline',
      ghost: 'btn-ghost',
      slate: 'btn-primary',
      utility: 'btn-utility',
    },
    size: {
      default: 'min-h-12 px-7',
      sm: 'min-h-11 px-5 text-sm',
      lg: 'min-h-14 px-8 text-base',
      icon: 'h-11 w-11 p-0',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
})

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
