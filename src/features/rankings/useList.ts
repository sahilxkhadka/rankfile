import type { Row } from '@pipeline/metrics.mjs';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

type List = { key: string; rows: Row[] };

/** The list called `key`. It starts as the one the page came with, and the old one stays until the next has downloaded. */
export function useList(key: string, load: (key: string) => Promise<Row[]>, own: List) {
  const [start] = useState(own);
  const [list, setList] = useState(own);
  useEffect(() => {
    let current = true;
    const rows = key === start.key ? Promise.resolve(start.rows) : load(key);
    rows.then((next) => { if (current) setList({ key, rows: next }); }, () => toast("That ranking didn't load. Try again."));
    return () => { current = false; };
  }, [key, load, start]);
  return list;
}
