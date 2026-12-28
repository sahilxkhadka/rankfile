import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { cn } from '@/lib/utils';

/** Leaves the scrollbar alone, because hiding it moves the whole page. Hold the page still with `holdPage` instead. */
function Dialog(props: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root data-slot="dialog" modal="trap-focus" {...props} />;
}

function DialogContent({ className, children, ...props }: DialogPrimitive.Popup.Props) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop data-slot="dialog-overlay" className="fixed inset-0 isolate z-50 bg-[rgb(1_4_9/0.6)] duration-200 fill-mode-forwards data-closed:animate-out data-closed:fade-out-0 data-open:animate-in data-open:fade-in-0" />
      <DialogPrimitive.Popup data-slot="dialog-content" className={cn('fixed top-[13vh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-160 -translate-x-1/2 overflow-hidden rounded-3xl bg-popover text-popover-foreground shadow-2xl ring-1 ring-border outline-none duration-200 fill-mode-forwards data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-open:slide-in-from-top-4', className)} {...props}>
        {children}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  );
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return <DialogPrimitive.Title data-slot="dialog-title" className={cn('text-xl', className)} {...props} />;
}

export { Dialog, DialogContent, DialogTitle };
