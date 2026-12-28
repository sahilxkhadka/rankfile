import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

// How they look is in base.css, so a long class list isn't repeated on every page.
const buttonVariants = cva('btn', {
  variants: {
    variant: {
      /** The one thing to do here. */
      default: 'btn-main',
      /** Everything else. */
      secondary: 'btn-quiet',
      ghost: 'btn-ghost',
      /** Sits in a row of tabs. */
      tab: 'line-tab',
      /** Looks however the place it sits in says. */
    },
    size: {
      default: '',
      icon: 'size-11 px-0',
      round: 'size-11 rounded-full px-0 max-[860px]:size-10',
      'icon-xs': 'size-9 px-0 [&_svg:not([class*="size-"])]:size-4',
    },
  },
  defaultVariants: { variant: 'default', size: 'default' },
});

function Button({ className, variant, size, ...props }: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return <ButtonPrimitive data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
