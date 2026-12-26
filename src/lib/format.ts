import { claudeShare, streakDays, type Lens, type Row } from '@pipeline/metrics.mjs';
import type { Country } from './types';

export const num = (value: number) => value.toLocaleString('en-US');
export const compact = (value: number) => Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
export const signed = (value: number) => `${value > 0 ? '+' : ''}${num(value)}%`;
export const plural = (count: number, one: string, many = `${one}s`) => `${num(count)} ${count === 1 ? one : many}`;
export const flag = (iso: string) => String.fromCodePoint(...[...iso].map((ch) => 0x1f1a5 + ch.charCodeAt(0)));
export const avatar = (id: number, size = 96) => `https://avatars.githubusercontent.com/u/${id}?s=${size}`;

// Browsers disagree on short month names, and a page built ahead must read the same in all of them.
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const month = (date: Date) => MONTHS[date.getUTCMonth()].slice(0, 3);
export const day = (date: Date) => `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`;

const THE = /^(United |Netherlands|Philippines|Bahamas|Gambia|Maldives|Central African|Dominican|Democratic|DR |Republic|Comoros|Seychelles|Solomon|Marshall)/;
/** A country's name as it reads in a sentence: "in the Netherlands", but "in Nepal". */
export const inside = (name: string) => `in ${THE.test(name) ? 'the ' : ''}${name}`;

/** Someone's number in a ranking, as shown in its table. */
export const show = (lens: Lens, u: Row) => (lens.key === 'momentum' ? signed(u.momentum) : lens.key === 'streak' ? `${streakDays(u.streak)}${lens.unit}` : `${num(lens.value(u))}${lens.unit}`);

/** A percentage once enough people are checked to mean something, plain counts before that. */
export const claudeUse = (c: Country) => (c.checked >= 30 ? `${Math.round((c.withClaude / c.checked) * 100)}%` : `${c.withClaude} of ${c.checked}`);
export const claudeUnclear = (u: Row) => !!u.claude && claudeShare(u) === null;
