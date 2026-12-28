import { Input as InputPrimitive } from '@base-ui/react/input';
import type { ComponentProps } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

function InputGroup({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="input-group" role="group" className={cn('flex h-11 w-full min-w-0 items-center rounded-(--round) border border-border bg-popover transition-colors focus-within:border-ring focus-within:ring-1 focus-within:ring-ring', className)} {...props} />;
}

function InputGroupAddon({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="input-group-addon" className={cn("order-first flex items-center pl-3.5 text-muted-foreground select-none [&>svg:not([class*='size-'])]:size-5", className)} {...props} />;
}

function InputGroupButton(props: ComponentProps<typeof Button>) {
  return <Button data-slot="input-group-button" type="button" variant="ghost" size="icon-xs" className="mr-1 text-muted-foreground" {...props} />;
}

function InputGroupInput({ className, ...props }: ComponentProps<'input'>) {
  return <InputPrimitive data-slot="input-group-control" className={cn('h-full min-w-0 flex-1 bg-transparent px-3 pt-(--sit) text-base font-medium outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden', className)} {...props} />;
}

export { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput };
