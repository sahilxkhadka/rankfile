import { SearchIcon, XIcon } from 'lucide-react';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group';

/** Narrows the list on the page as the visitor types. */
export const Find = ({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) => (
  <InputGroup className="find">
    <InputGroupAddon><SearchIcon /></InputGroupAddon>
    <InputGroupInput type="search" value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} placeholder={label} aria-label={label} autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="search" />
    {value && <InputGroupButton aria-label="Clear" onClick={() => onChange('')}><XIcon /></InputGroupButton>}
  </InputGroup>
);
