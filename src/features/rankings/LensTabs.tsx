import { LENSES } from '@pipeline/metrics.mjs';
import { Tabs } from '@/components/Tabs';

const TABS = LENSES.map(({ key, title }) => ({ key, label: title, clay: key === 'claude' }));

export const LensTabs = ({ value, onChange }: { value: string; onChange: (key: string) => void }) => <Tabs label="Rank by" value={value} tabs={TABS} onChange={onChange} />;
