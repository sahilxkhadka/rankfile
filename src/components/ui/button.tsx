import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

// Overpass sits high in its line, so text gets a little space above it and icons give that space back.
const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-xl border-2 border-transparent pt-[0.16em] font-extrabold whitespace-nowrap no-underline select-none transition-[translate,scale,box-shadow,background-color,border-color,color] duration-250 ease-(--ease) active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:-mt-[0.16em] [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:-translate-y-[3px] hover:shadow-[0_10px_0_-4px_color-mix(in_srgb,var(--yellow)_45%,transparent)] active:translate-y-0 active:shadow-none',
        secondary: 'bg-secondary text-secondary-foreground hover:-translate-y-[3px] hover:shadow-[0_10px_0_-4px_color-mix(in_srgb,var(--soft)_30%,transparent)] active:translate-y-0 active:shadow-none',
        field: 'justify-between bg-secondary font-semibold text-secondary-foreground hover:border-border aria-expanded:border-ring',
        outline: 'justify-between border-current/28 bg-transparent font-bold text-current hover:border-current aria-expanded:border-current',
        ghost: 'bg-transparent hover:bg-accent hover:text-accent-foreground',
      },
      size: {
        default: 'h-12 px-5',
        sm: 'h-11 px-4',
        icon: 'size-11',
        'icon-xs': 'size-9 rounded-lg [&_svg:not([class*="size-"])]:size-4',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

function Button({ className, variant, size, ...props }: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return <ButtonPrimitive data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
