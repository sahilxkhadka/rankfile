import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

// What every button shares is `.btn` in base.css, so its long class list isn't repeated on every page.
const buttonVariants = cva(
  'btn',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:-translate-y-[3px] hover:shadow-[0_10px_0_-4px_color-mix(in_srgb,var(--signal)_45%,transparent)] active:translate-y-0 active:shadow-none',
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
