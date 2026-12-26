import { Toggle as TogglePrimitive } from '@base-ui/react/toggle';
import { ToggleGroup as ToggleGroupPrimitive } from '@base-ui/react/toggle-group';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const toggleVariants = cva(
  'relative inline-flex shrink-0 cursor-pointer touch-manipulation items-center justify-center gap-1.5 pt-[0.16em] whitespace-nowrap select-none transition-[color,background-color,border-color,scale] duration-200 active:scale-[0.96]',
  {
    variants: {
      variant: {
        tab: 'h-11 rounded-lg px-4 font-bold text-muted-foreground hover:text-foreground aria-pressed:text-ink',
        segment: 'h-10.5 rounded-lg px-4.5 font-bold text-muted-foreground hover:text-foreground aria-pressed:bg-foreground aria-pressed:text-ink',
        pill: 'h-10.5 rounded-full border-2 border-border px-4 font-semibold hover:border-foreground aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background',
      },
    },
    defaultVariants: { variant: 'tab' },
  },
);

function ToggleGroup({ className, ...props }: ToggleGroupPrimitive.Props) {
  return <ToggleGroupPrimitive data-slot="toggle-group" className={cn('flex items-center gap-1', className)} {...props} />;
}

function ToggleGroupItem({ className, variant, ...props }: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  return <TogglePrimitive data-slot="toggle-group-item" className={cn(toggleVariants({ variant, className }))} {...props} />;
}

export { ToggleGroup, ToggleGroupItem };
