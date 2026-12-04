import type { ButtonHTMLAttributes } from 'react'
import { Slot, Slottable } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

/**
 * Buttons are gilt-edged card mounts (see `.btn` in globals.css): one
 * chamfered silhouette, a raised card lip, a recessed centre and an engraved
 * contour. "default" is the gold-foil mount, "outline" the ivory card mount
 * with a gold contour, "utility" the same mount at its smallest for header
 * controls.
 */
const buttonVariants = cva('btn', {
  variants: {
    variant: {
      default: 'btn-gilt',
      outline: 'btn-ivory',
      ghost: 'btn-ghost text-foreground hover:text-gold',
      slate: 'btn-gilt',
      utility: 'btn-utility',
    },
    size: {
      default: 'h-11 px-8',
      sm: 'btn-sm h-9 px-5',
      lg: 'btn-lg h-12 px-10',
      icon: 'h-9 w-9 p-0',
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

export function Button({ className, variant, size, asChild = false, children, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button'
  return (
    <Comp className={cn(buttonVariants({ variant, size, className }))} {...props}>
      {/* The engraved contour layer; with asChild it is merged into the child. */}
      <span aria-hidden className="btn-engrave" />
      <Slottable>{children}</Slottable>
    </Comp>
  )
}

export { buttonVariants }
