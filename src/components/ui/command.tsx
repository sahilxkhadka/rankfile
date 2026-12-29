import { Command as CommandPrimitive } from 'cmdk';
import type { ComponentProps, ReactNode } from 'react';
import { SearchGlass } from '@/components/SearchGlass';
import { cn } from '@/lib/utils';

function Command({ className, ...props }: ComponentProps<typeof CommandPrimitive>) {
  return <CommandPrimitive data-slot="command" className={cn('flex size-full min-h-0 flex-col overflow-hidden', className)} {...props} />;
}

/** `children` sit after the field, for a close button. `busy` is while its results are on their way. */
function CommandInput({ className, busy = false, children, ...props }: Omit<ComponentProps<typeof CommandPrimitive.Input>, 'children'> & { busy?: boolean; children?: ReactNode }) {
  return (
    <div data-slot="command-input-wrapper" className="flex shrink-0 items-center gap-3 border-b border-border py-2 pr-2 pl-5">
      <span className="text-muted-foreground"><SearchGlass busy={busy} /></span>
      <CommandPrimitive.Input data-slot="command-input" className={cn('h-12 min-w-0 flex-1 bg-transparent text-xl font-semibold outline-none placeholder:font-medium placeholder:text-muted-foreground', className)} {...props} />
      {children}
    </div>
  );
}

function CommandList({ className, ...props }: ComponentProps<typeof CommandPrimitive.List>) {
  return <CommandPrimitive.List data-slot="command-list" data-lenis-prevent className={cn('scroller max-h-[56vh] min-h-0 scroll-py-2 py-2 pl-2 outline-none', className)} {...props} />;
}

function CommandEmpty({ className, ...props }: ComponentProps<typeof CommandPrimitive.Empty>) {
  return <CommandPrimitive.Empty data-slot="command-empty" className={cn('px-3 py-6 text-muted-foreground', className)} {...props} />;
}

function CommandGroup({ className, ...props }: ComponentProps<typeof CommandPrimitive.Group>) {
  return <CommandPrimitive.Group data-slot="command-group" className={cn('**:[[cmdk-group-heading]]:px-3 **:[[cmdk-group-heading]]:pt-3 **:[[cmdk-group-heading]]:pb-1 **:[[cmdk-group-heading]]:text-sm **:[[cmdk-group-heading]]:font-semibold **:[[cmdk-group-heading]]:text-muted-foreground', className)} {...props} />;
}

// With a finger nothing is highlighted until it is touched, as in a phone's own lists.
function CommandItem({ className, ...props }: ComponentProps<typeof CommandPrimitive.Item>) {
  return <CommandPrimitive.Item data-slot="command-item" className={cn('group/command-item flex min-h-13 cursor-pointer touch-manipulation items-center gap-3 rounded-xl px-3 py-1.5 outline-none select-none active:bg-accent active:text-accent-foreground pointer-fine:data-selected:bg-accent pointer-fine:data-selected:text-accent-foreground', className)} {...props} />;
}

export { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList };
