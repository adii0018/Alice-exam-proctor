import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/40 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default:
          'bg-zinc-50 text-zinc-950 hover:bg-white shadow-[0_1px_0_0_rgba(255,255,255,0.4)_inset,0_12px_32px_-10px_rgba(255,255,255,0.22)]',
        outline:
          'border border-white/12 bg-white/[0.03] text-zinc-200 hover:border-white/25 hover:bg-white/[0.07] hover:text-white backdrop-blur-md',
        ghost: 'text-zinc-400 hover:text-white hover:bg-white/[0.05]',
        emerald:
          'bg-emerald-400 text-zinc-950 hover:bg-emerald-300 font-semibold shadow-[0_0_28px_-8px_rgba(52,211,153,0.65)]',
      },
      size: {
        default: 'h-11 px-6 py-2.5 text-sm',
        sm: 'h-9 px-4 text-xs',
        lg: 'h-12 px-7 text-sm',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

const Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : 'button'
  return (
    <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
  )
})
Button.displayName = 'Button'

export { Button, buttonVariants }
