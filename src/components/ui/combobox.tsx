import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox';
import { CheckIcon, ChevronsUpDownIcon } from 'lucide-react';
import { SearchGlass } from '@/components/SearchGlass';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { cn } from '@/lib/utils';

const Combobox = ComboboxPrimitive.Root;

function ComboboxTrigger({ className, children, ...props }: ComboboxPrimitive.Trigger.Props) {
  return (
    <ComboboxPrimitive.Trigger data-slot="combobox-trigger" className={cn(className)} {...props}>
      {children}
      <ChevronsUpDownIcon className="size-4 opacity-60" />
    </ComboboxPrimitive.Trigger>
  );
}

function ComboboxInput({ className, busy = false, ...props }: ComboboxPrimitive.Input.Props & { busy?: boolean }) {
  return (
    <InputGroup className={cn('shrink-0 dark:bg-background', className as string)}>
      <InputGroupAddon><SearchGlass busy={busy} /></InputGroupAddon>
      <ComboboxPrimitive.Input render={<InputGroupInput autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="search" />} {...props} />
    </InputGroup>
  );
}

function ComboboxContent({ className, ...props }: ComboboxPrimitive.Popup.Props) {
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner sideOffset={6} align="start" className="isolate z-50">
        <ComboboxPrimitive.Popup data-slot="combobox-content" className={cn('flex max-h-[min(26rem,var(--available-height))] w-[max(var(--anchor-width),18rem)] origin-(--transform-origin) flex-col overflow-hidden rounded-2xl bg-popover p-1.5 text-popover-foreground shadow-xl ring-1 ring-border outline-none duration-150 fill-mode-forwards data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95', className)} {...props} />
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  );
}

function ComboboxList({ className, ...props }: ComboboxPrimitive.List.Props) {
  return <ComboboxPrimitive.List data-slot="combobox-list" data-lenis-prevent className={cn('scroller -mr-1.5 -mb-1.5 min-h-0 flex-1 scroll-py-1.5 py-1.5 outline-none data-empty:p-0', className)} {...props} />;
}

function ComboboxItem({ className, children, ...props }: ComboboxPrimitive.Item.Props) {
  return (
    <ComboboxPrimitive.Item data-slot="combobox-item" className={cn('flex min-h-11 cursor-pointer touch-manipulation items-center gap-2.5 rounded-lg px-3 outline-none select-none active:bg-accent active:text-accent-foreground pointer-fine:data-highlighted:bg-accent pointer-fine:data-highlighted:text-accent-foreground', className)} {...props}>
      {children}
      <ComboboxPrimitive.ItemIndicator render={<CheckIcon className="ml-auto size-4.5 shrink-0" />} />
    </ComboboxPrimitive.Item>
  );
}

function ComboboxEmpty({ className, ...props }: ComboboxPrimitive.Empty.Props) {
  return <ComboboxPrimitive.Empty data-slot="combobox-empty" className={cn('px-3 text-muted-foreground not-empty:py-5', className)} {...props} />;
}

export { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger };
