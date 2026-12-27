import { SearchIcon, XIcon } from 'lucide-react';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group';

/** Narrows the list on the page as the visitor types. */
export const Find = ({ value, onChange }: { value: string; onChange: (value: string) => void }) => (
  <InputGroup className="find">
    <InputGroupAddon><SearchIcon /></InputGroupAddon>
    <InputGroupInput type="search" value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} placeholder="Find someone" aria-label="Find someone" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="search" />
    {value && <InputGroupButton aria-label="Clear" onClick={() => onChange('')}><XIcon /></InputGroupButton>}
  </InputGroup>
);
