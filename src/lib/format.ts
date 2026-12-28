import { claudeShare, streakText, type Lens, type Row } from '@pipeline/metrics.mjs';
import type { Profile } from '@/server/atlas';
import type { Country } from './types';

export const num = (value: number) => value.toLocaleString('en-US');
export const compact = (value: number) => Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
export const signed = (value: number) => `${value > 0 ? '+' : ''}${num(value)}%`;
export const plural = (count: number, one: string, many = `${one}s`) => `${num(count)} ${count === 1 ? one : many}`;
const ENDINGS: Record<string, string> = { one: 'st', two: 'nd', few: 'rd', other: 'th' };
export const ordinal = (place: number) => num(place) + ENDINGS[new Intl.PluralRules('en', { type: 'ordinal' }).select(place)];
export const flag = (iso: string) => String.fromCodePoint(...[...iso].map((ch) => 0x1f1a5 + ch.charCodeAt(0)));
export const avatar = (id: number, size = 96) => `https://avatars.githubusercontent.com/u/${id}?s=${size}`;

// Browsers disagree on short month names, and a page built ahead must read the same in all of them.
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const month = (date: Date) => MONTHS[date.getUTCMonth()].slice(0, 3);
export const day = (date: Date) => `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`;

const THE = /^(United |Netherlands|Philippines|Bahamas|Gambia|Maldives|Central African|Dominican|Democratic|DR |Republic|Comoros|Seychelles|Solomon|Marshall)/;
/** A country's name as it reads in a sentence: "in the Netherlands", but "in Nepal". */
export const inside = (name: string) => `in ${THE.test(name) ? 'the ' : ''}${name}`;

/** Someone's page in a few words, for the browser tab and search results. */
export const headline = ({ user: u, rank, country }: Pick<Profile, 'user' | 'rank' | 'country'>) => `${u.name === u.login ? u.login : `${u.name} (${u.login})`}: #${rank} on GitHub ${inside(country.name)}`;

/** Someone's number in a ranking, as shown in its table. */
export const show = (lens: Lens, u: Row) => (lens.key === 'momentum' ? signed(u.momentum) : lens.key === 'streak' ? streakText(u.streak) : num(lens.value(u)));

/** How many of the people checked use Claude: a percentage once there are enough of them to mean something, a count before that. */
export const claudeUse = (c: Pick<Country, 'checked' | 'withClaude'>) => (c.checked >= 30 ? `${Math.round((c.withClaude / c.checked) * 100)}%` : num(c.withClaude));
export const claudeUnclear = (u: Row) => !!u.claude && claudeShare(u) === null;
