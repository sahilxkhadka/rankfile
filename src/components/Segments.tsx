import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

/** A small switch between two or three ways to see the same thing. */
export const Segments = ({ label, value, options, onChange }: { label: string; value: string; options: { key: string; label: string }[]; onChange: (key: string) => void }) => (
  <ToggleGroup className="segments" aria-label={label} value={[value]} onValueChange={([next]) => next && onChange(next as string)}>
    {options.map((option) => <ToggleGroupItem key={option.key} value={option.key}>{option.label}</ToggleGroupItem>)}
  </ToggleGroup>
);
