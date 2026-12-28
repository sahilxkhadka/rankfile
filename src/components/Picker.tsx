'use client';
import { ChevronsUpDownIcon } from 'lucide-react';
import { Suspense, lazy, useState, type ReactNode } from 'react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Flag } from './Flag';

export type Option = { value: string; label: string; note?: string; iso?: string };
export type PickerProps = {
  label: string; value: string; options: Option[]; onChange: (value: string) => void;
  variant?: 'secondary' | 'tab'; className?: string;
  /** What the button says, when it isn't the current choice. */
  text?: ReactNode;
};

const menu = () => import('./PickerMenu');
const PickerMenu = lazy(menu);

/** One choice from a list. The list itself downloads when someone reaches for the button. */
export function Picker(props: PickerProps) {
  const [wanted, setWanted] = useState(false);
  const button = (
    <button type="button" aria-haspopup="listbox" aria-label={`${props.label}: ${labelOf(props)}`} className={look(props)} onPointerEnter={menu} onFocus={menu} onClick={() => setWanted(true)}>
      <Current {...props} /><ChevronsUpDownIcon className="size-4 opacity-60" />
    </button>
  );
  return wanted ? <Suspense fallback={button}><PickerMenu {...props} /></Suspense> : button;
}

const chosen = ({ options, value }: PickerProps) => options.find((o) => o.value === value);
export const labelOf = (props: PickerProps) => chosen(props)?.label ?? '';
export const look = ({ variant = 'secondary', className }: PickerProps) => cn(buttonVariants({ variant }), 'min-w-0', className);

export const Row = ({ option }: { option?: Omit<Option, 'label'> & { label: ReactNode } }) => (
  <>
    {option?.iso && <Flag iso={option.iso} />}
    <span className="min-w-0 flex-1 truncate text-left">{option?.label}</span>
    {option?.note && <span className="text-sm opacity-65">{option.note}</span>}
  </>
);
export const Current = (props: PickerProps) => <Row option={props.text ? { value: '', label: props.text } : { value: '', label: '', ...chosen(props), note: undefined }} />;
