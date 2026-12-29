import { Popover as PopoverPrimitive } from '@base-ui/react/popover';
import { cn } from '@/lib/utils';

const Popover = PopoverPrimitive.Root;
const PopoverTrigger = (props: PopoverPrimitive.Trigger.Props) => <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;

/** A small card with an arrow to what opened it. It keeps clear of the screen's edges and moves below when there is no room above. */
function PopoverContent({ className, children, ...props }: PopoverPrimitive.Popup.Props) {
  return (
    <PopoverPrimitive.Portal>
      {/* On a touch screen, tapping away only closes the card. It doesn't also press what is underneath. */}
      <PopoverPrimitive.Backdrop className="fixed inset-0 z-50 pointer-fine:hidden" />
      <PopoverPrimitive.Positioner side="top" sideOffset={10} arrowPadding={14} collisionPadding={12} className="isolate z-50">
        <PopoverPrimitive.Popup data-slot="popover-content" className={cn('w-max max-w-[min(18.5rem,var(--available-width))] origin-(--transform-origin) rounded-2xl bg-popover px-4 py-3 text-[0.92rem] leading-normal text-pretty text-popover-foreground shadow-xl ring-1 ring-border outline-none duration-150 fill-mode-forwards data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 [&_a]:font-semibold [&_a]:whitespace-nowrap', className)} {...props}>
          {children}
          <PopoverPrimitive.Arrow className="size-3 rotate-45 border-border bg-popover data-[side=bottom]:-top-1.5 data-[side=bottom]:rounded-tl-[3px] data-[side=bottom]:border-t data-[side=bottom]:border-l data-[side=top]:-bottom-1.5 data-[side=top]:rounded-br-[3px] data-[side=top]:border-r data-[side=top]:border-b" />
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

export { Popover, PopoverContent, PopoverTrigger };
