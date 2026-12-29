import { claudeShare, type Lens, type Row } from '@pipeline/metrics.mjs';
import type { Profile } from '@/server/atlas';

export const num = (value: number) => value.toLocaleString('en-US');
export const compact = (value: number) => Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
export const signed = (value: number) => `${value > 0 ? '+' : ''}${num(value)}%`;
export const plural = (count: number, one: string, many = `${one}s`) => `${num(count)} ${count === 1 ? one : many}`;
export const flag = (iso: string) => String.fromCodePoint(...[...iso].map((ch) => 0x1f1a5 + ch.charCodeAt(0)));
export const avatar = (id: number, size = 96) => `https://avatars.githubusercontent.com/u/${id}?s=${size}`;

// Browsers disagree on short month names, and a page built ahead must read the same in all of them.
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const month = (date: Date) => MONTHS[date.getUTCMonth()].slice(0, 3);
export const monthYear = (date: Date) => `${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
export const day = (date: Date) => `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`;

const THE = /^(United |Netherlands|Philippines|Bahamas|Gambia|Maldives|Central African|Dominican|Democratic|DR |Republic|Comoros|Seychelles|Solomon|Marshall)/;
/** A country's name as it reads in a sentence: "in the Netherlands", but "in Nepal". */
export const inside = (name: string) => `in ${THE.test(name) ? 'the ' : ''}${name}`;

/** Several things in a sentence: "one, two and three". */
export const list = (parts: string[]) => (parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`);
/** Someone's name with their username, where they have both. */
export const who = (u: { name: string; login: string }) => (!u.name || u.name === u.login ? u.login : `${u.name} (${u.login})`);

/** Someone's page in a few words, for the browser tab and search results. */
export const headline = ({ user: u, rank, country }: Pick<Profile, 'user' | 'rank' | 'country'>) => `${who(u)}: #${rank} on GitHub ${inside(country.name)}`;

/** Someone's number in a ranking, as shown in its table. */
export const show = (lens: Lens, u: Row) => num(lens.value(u));

/** GitHub's commit search leaves some people out altogether, so nobody can tell. */
export const claudeHidden = (u: Row) => !!u.claude && u.claude.total === 0 && u.commits > 0;
export const claudeUnclear = (u: Row) => !!u.claude && claudeShare(u) === null;
