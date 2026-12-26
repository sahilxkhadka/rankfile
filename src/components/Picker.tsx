import { CheckIcon, ChevronsUpDownIcon } from 'lucide-react';
import { useState } from 'react';
import { buttonVariants } from '@/components/ui/button';
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger } from '@/components/ui/combobox';
import { Drawer, DrawerClose, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { flag } from '../lib/data';
import { usePhone } from '../lib/media';
import { cn } from '../lib/utils';

export type Option = { value: string; label: string; note?: string; iso?: string };
type Props = { label: string; value: string; options: Option[]; onChange: (value: string) => void; variant?: 'field' | 'outline'; className?: string; /** What the button says, when it isn't the current choice. */ text?: string };

/** One choice from a list: a menu on a desktop, a bottom sheet on a phone. Long lists can be searched. */
export function Picker(props: Props) {
  const phone = usePhone();
  if (phone) return <Sheet {...props} />;
  return props.options.length > 8 ? <Searchable {...props} /> : <Short {...props} />;
}

const look = ({ variant = 'field', className }: Pick<Props, 'variant' | 'className'>) => cn(buttonVariants({ variant }), 'min-w-0 gap-2.5 px-4', className);

const Shown = ({ text, current }: { text?: string; current: Option | null }) => <Row option={text ? { value: '', label: text } : current ? { ...current, note: undefined } : undefined} />;

const Row = ({ option }: { option?: Option }) => (
  <>
    {option?.iso && <span className="flag">{flag(option.iso)}</span>}
    <span className="min-w-0 flex-1 truncate text-left">{option?.label}</span>
    {option?.note && <span className="text-sm opacity-65">{option.note}</span>}
  </>
);

function Short(props: Props) {
  const { label, value, options, onChange } = props;
  return (
    <Select items={options} value={value} onValueChange={(next) => onChange(next ?? '')}>
      <SelectTrigger aria-label={label} className={look(props)}><SelectValue /></SelectTrigger>
      <SelectContent>{options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
    </Select>
  );
}

const List = ({ label, onPick }: { label: string; onPick?: (option: Option) => void }) => (
  <>
    <ComboboxInput placeholder="Search" aria-label={`Search: ${label}`} />
    <ComboboxEmpty>Nothing matches.</ComboboxEmpty>
    <ComboboxList>{(o: Option) => <ComboboxItem key={o.value} value={o} onClick={() => onPick?.(o)}><Row option={o} /></ComboboxItem>}</ComboboxList>
  </>
);

function Searchable(props: Props) {
  const { label, value, options, onChange } = props;
  const current = options.find((o) => o.value === value) ?? null;
  return (
    <Combobox items={options} value={current} onValueChange={(o: Option | null) => o && onChange(o.value)} itemToStringLabel={(o: Option) => o.label} autoHighlight>
      <ComboboxTrigger aria-label={`${label}: ${current?.label ?? ''}`} className={look(props)}><Shown text={props.text} current={current} /></ComboboxTrigger>
      <ComboboxContent><List label={label} /></ComboboxContent>
    </Combobox>
  );
}

function Sheet(props: Props) {
  const { label, value, options, onChange } = props;
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value) ?? null;
  const pick = (next: string) => { setOpen(false); if (next !== value) onChange(next); };
  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger aria-label={`${label}: ${current?.label ?? ''}`} className={look(props)}><Shown text={props.text} current={current} /><ChevronsUpDownIcon className="size-4 opacity-60" /></DrawerTrigger>
      <DrawerContent className={options.length > 8 ? 'h-[calc(100dvh-5rem)]' : ''} initialFocus={false}>
        <DrawerHeader><DrawerTitle>{label}</DrawerTitle></DrawerHeader>
        <div className="flex min-h-0 flex-1 flex-col px-3 pb-3">
          {options.length > 8 ? (
            <Combobox inline open items={options} value={current} itemToStringLabel={(o: Option) => o.label}>
              <List label={label} onPick={(o) => pick(o.value)} />
            </Combobox>
          ) : (
            <ul>{options.map((o) => (
              <li key={o.value}><DrawerClose aria-pressed={o.value === value} onClick={() => o.value !== value && onChange(o.value)} className="flex min-h-13 w-full items-center gap-2.5 rounded-lg px-3 text-left active:bg-accent active:text-accent-foreground aria-pressed:font-bold"><Row option={o} />{o.value === value && <CheckIcon className="size-4.5" />}</DrawerClose></li>
            ))}</ul>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
