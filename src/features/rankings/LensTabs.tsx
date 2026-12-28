import { Tabs } from '@/components/Tabs';
import { TABS } from '@/lib/lenses';

const ITEMS = TABS.map(({ key, title }) => ({ key, label: title, clay: key === 'claude' }));

export const LensTabs = ({ value, onChange }: { value: string; onChange: (key: string) => void }) => <Tabs label="Rank by" value={value} tabs={ITEMS} onChange={onChange} />;
