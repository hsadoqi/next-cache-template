import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'

const spinnerVariants = cva('inline-block shrink-0 align-[-0.125em]', {
  variants: {
    variant: {
      ring: 'animate-[spin_0.8s_linear_infinite] rounded-full bg-[conic-gradient(color-mix(in_oklab,currentColor_15%,transparent),currentColor)] mask-[radial-gradient(farthest-side,transparent_calc(100%-var(--spinner-stroke)),black_calc(100%-var(--spinner-stroke)+0.5px))] motion-reduce:animate-pulse',
      // Sits on the baseline, like an ellipsis
      dots: 'inline-flex items-center justify-between align-baseline',
    },
    size: {
      // Scales with the surrounding text, so it fits any line or button.
      text: 'size-[1em] [--spinner-stroke:26%]',
      sm: 'size-4 [--spinner-stroke:24%]',
      md: 'size-6 [--spinner-stroke:20%]',
      lg: 'size-10 [--spinner-stroke:16%]',
    },
  },
  defaultVariants: {
    variant: 'ring',
    size: 'text',
  },
})

const dotDelays = ['', '[animation-delay:160ms]', '[animation-delay:320ms]']

/**
 * Announces "Loading" to screen readers by default. Pass `aria-hidden` when
 * nearby text already says what is loading, so it isn't announced twice.
 */
function Spinner({
  className,
  variant = 'ring',
  size = 'text',
  'aria-hidden': ariaHidden,
  'aria-label': ariaLabel = 'Loading',
  ...props
}: Omit<React.ComponentProps<'span'>, 'children'> &
  VariantProps<typeof spinnerVariants>) {
  const isHidden = ariaHidden === true || ariaHidden === 'true'

  return (
    <span
      data-slot="spinner"
      aria-hidden={isHidden || undefined}
      role={isHidden ? undefined : 'status'}
      aria-label={isHidden ? undefined : ariaLabel}
      className={cn(spinnerVariants({ variant, size }), className)}
      {...props}
    >
      {variant === 'dots' &&
        dotDelays.map((delay) => (
          <span
            key={delay}
            className={cn(
              'size-[26%] animate-[pulse_1.2s_ease-in-out_infinite] rounded-full bg-current forced-colors:bg-[CanvasText]',
              delay,
            )}
          />
        ))}
    </span>
  )
}

export { Spinner, spinnerVariants }
