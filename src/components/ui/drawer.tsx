import { Drawer as DrawerPrimitive } from '@base-ui/react/drawer';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** A sheet that rises from the bottom edge and can be flicked away. */
function Drawer(props: DrawerPrimitive.Root.Props) {
  return <DrawerPrimitive.Root data-slot="drawer" swipeDirection="down" {...props} />;
}

const DrawerTrigger = DrawerPrimitive.Trigger;
const DrawerClose = DrawerPrimitive.Close;

function DrawerContent({ className, children, ...props }: DrawerPrimitive.Popup.Props) {
  return (
    <DrawerPrimitive.Portal>
      <DrawerPrimitive.Backdrop data-slot="drawer-overlay" className="fixed inset-0 z-50 min-h-dvh bg-[rgb(10_22_30/0.55)] opacity-[calc(1-var(--drawer-swipe-progress))] transition-opacity duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] select-none data-ending-style:pointer-events-none data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:duration-0 supports-[-webkit-touch-callout:none]:absolute" />
      <DrawerPrimitive.Viewport data-slot="drawer-viewport" className="fixed inset-0 z-50">
        <DrawerPrimitive.Popup
          data-slot="drawer-content"
          className={cn(
            'fixed inset-x-0 bottom-0 flex max-h-[calc(100dvh-3.5rem)] flex-col rounded-t-3xl bg-popover pb-[env(safe-area-inset-bottom)] text-popover-foreground outline-none',
            'translate-y-(--drawer-swipe-movement-y) transition-transform duration-450 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform data-ending-style:translate-y-full data-starting-style:translate-y-full data-swiping:duration-0 data-swiping:select-none',
            // Covers the gap below when the sheet is pulled up too far.
            'after:absolute after:inset-x-0 after:top-full after:h-20 after:bg-popover',
            className,
          )}
          {...props}
        >
          <div aria-hidden="true" className="mx-auto mt-2.5 h-1.5 w-11 shrink-0 rounded-full bg-border" />
          <DrawerPrimitive.Content className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</DrawerPrimitive.Content>
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPrimitive.Portal>
  );
}

function DrawerHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="drawer-header" className={cn('shrink-0 px-5 pt-4 pb-3', className)} {...props} />;
}

function DrawerTitle({ className, ...props }: DrawerPrimitive.Title.Props) {
  return <DrawerPrimitive.Title data-slot="drawer-title" className={cn('text-2xl', className)} {...props} />;
}

export { Drawer, DrawerClose, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger };
