'use client';
import { CheckIcon, ChevronsUpDownIcon } from 'lucide-react';
import { useMemo, useState, type KeyboardEvent } from 'react';
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger } from '@/components/ui/combobox';
import { Drawer, DrawerClose, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';
import { plain, useDebounced } from '@/lib/debounce';
import { usePhone } from '@/lib/media';
import { Current, Row, labelOf, look, type Option, type PickerProps } from './Picker';

/** The list behind a `Picker`, already open: a menu on a desktop, a bottom sheet on a phone. Long lists can be searched. */
export default function PickerMenu(props: PickerProps) {
  const phone = usePhone();
  if (phone) return <Sheet {...props} />;
  return props.options.length > 8 ? <Searchable {...props} /> : <Short {...props} />;
}

function Short(props: PickerProps) {
  const { label, value, options, onChange } = props;
  return (
    <Select defaultOpen modal={false} items={options} value={value} onValueChange={(next) => onChange(next ?? '')}>
      <SelectTrigger aria-label={`${label}: ${labelOf(props)}`} className={look(props)}><Current {...props} /></SelectTrigger>
      <SelectContent>{options.map((o) => <SelectItem key={o.value} value={o.value}><Row option={o} /></SelectItem>)}</SelectContent>
    </Select>
  );
}

/** The options that match, once the typing pauses. Pressing Enter before that takes the first match for what is in the box. */
function useMatches(options: Option[], onPick: (option: Option) => void) {
  const [text, setText] = useState('');
  const { settled, waiting } = useDebounced(text);
  const matching = (typed: string) => options.filter((o) => o.label.toLowerCase().includes(plain(typed)));
  const matches = useMemo(() => matching(settled), [options, settled]);
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' || !waiting) return;
    e.preventDefault();
    e.stopPropagation();
    const [first] = matching(text);
    if (first) onPick(first);
  };
  return { typing: { inputValue: text, onInputValueChange: setText, filteredItems: matches }, box: { busy: waiting, onKeyDownCapture: onKeyDown } };
}

const List = ({ label, box, onPick }: { label: string; box: ReturnType<typeof useMatches>['box']; onPick?: (option: Option) => void }) => (
  <>
    <ComboboxInput placeholder="Search" aria-label={`Search: ${label}`} {...box} />
    <ComboboxEmpty>Nothing matches.</ComboboxEmpty>
    <ComboboxList>{(o: Option) => <ComboboxItem key={o.value} value={o} onClick={() => onPick?.(o)}><Row option={o} /></ComboboxItem>}</ComboboxList>
  </>
);

function Searchable(props: PickerProps) {
  const { label, value, options, onChange } = props;
  const [open, setOpen] = useState(true);
  const current = options.find((o) => o.value === value) ?? null;
  const { typing, box } = useMatches(options, (o) => { setOpen(false); onChange(o.value); });
  return (
    <Combobox open={open} onOpenChange={setOpen} items={options} {...typing} value={current} onValueChange={(o: Option | null) => o && onChange(o.value)} itemToStringLabel={(o: Option) => o.label} autoHighlight>
      <ComboboxTrigger aria-label={`${label}: ${current?.label ?? ''}`} className={look(props)}><Current {...props} /></ComboboxTrigger>
      <ComboboxContent><List label={label} box={box} /></ComboboxContent>
    </Combobox>
  );
}

function Sheet(props: PickerProps) {
  const { label, value, options, onChange } = props;
  const [open, setOpen] = useState(true);
  const current = options.find((o) => o.value === value) ?? null;
  const pick = (next: string) => { setOpen(false); if (next !== value) onChange(next); };
  const { typing, box } = useMatches(options, (o) => pick(o.value));
  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger aria-label={`${label}: ${current?.label ?? ''}`} className={look(props)}><Current {...props} /><ChevronsUpDownIcon className="size-4 opacity-60" /></DrawerTrigger>
      <DrawerContent className={options.length > 8 ? 'h-[calc(100dvh-5rem)]' : ''} initialFocus={false}>
        <DrawerHeader><DrawerTitle>{label}</DrawerTitle></DrawerHeader>
        <div className="flex min-h-0 flex-1 flex-col px-3 pb-3">
          {options.length > 8 ? (
            <Combobox inline open items={options} {...typing} value={current} itemToStringLabel={(o: Option) => o.label}>
              <List label={label} box={box} onPick={(o) => pick(o.value)} />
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
