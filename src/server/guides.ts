import 'server-only';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { Marked, type Tokens } from 'marked';
import { at } from '@/lib/site';
import { facts } from './facts';

// The guides are Markdown files in guides/. Each becomes a page and a plain-text file.

export const KINDS = { rankfile: 'Using Rankfile', profile: 'Your GitHub profile', ai: 'Working with AI', numbers: 'What the numbers say' };
export type Kind = keyof typeof KINDS;
export type Guide = { slug: string; title: string; /** For menus and lists. */ short: string; description: string; kind: Kind; published: string; /** Markdown, with the numbers filled in. */ text: string };

const FOLDER = join(process.cwd(), 'guides');
/** The order they are listed in. A new guide goes last until it is given a place. */
const ORDER = ['github-rank-badge', 'get-ranked', 'ranking-data', 'missing-contributions', 'github-profile-readme', 'github-profile-badges', 'github-achievements', 'private-contributions', 'github-streaks', 'verified-commits', 'find-github-developers', 'ai-coding-top-developers', 'co-authored-by', 'agents-md', 'llms-txt', 'how-many-contributions', 'followers-to-rank', 'github-languages-by-country', 'weekend-coding'];
const place = (slug: string) => (ORDER.indexOf(slug) + ORDER.length + 1) % (ORDER.length + 1);

function read(file: string): Guide {
  const slug = file.replace('.md', '');
  const [, head, body] = /^---\n([^]*?)\n---\n([^]*)$/.exec(readFileSync(join(FOLDER, file), 'utf8'))!;
  const fill = (text: string) => text.replace(/\{\{(\w+)\}\}/g, (_, name: string) => { const fact = facts()[name]; if (fact === undefined) throw new Error(`guides/${file} names a fact that doesn't exist: ${name}`); return fact; });
  const meta = Object.fromEntries(fill(head).split('\n').map((line) => { const cut = line.indexOf(':'); return [line.slice(0, cut), line.slice(cut + 1).trim()]; }));
  return { slug, ...(meta as Pick<Guide, 'title' | 'short' | 'description' | 'kind' | 'published'>), text: fill(body) };
}
let all: Guide[] | undefined;
export const guides = () => (all ??= readdirSync(FOLDER).filter((file) => file.endsWith('.md')).map(read).sort((a, b) => place(a.slug) - place(b.slug)));
export const guide = (slug: string) => guides().find((entry) => entry.slug === slug)!;

const escape = (text: string) => text.replace(/[&<>"]/g, (sign) => `&#${sign.charCodeAt(0)};`);
const chart = (text: string) => { const [title, ...rows] = text.split('\n'); return { title, rows: rows.map((row) => { const [label, size, shown] = row.split(' | '); return { label, size: Number(size), shown }; }) }; };

const marked = new Marked({
  renderer: {
    heading({ tokens, depth, text }: Tokens.Heading) {
      const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>`;
    },
    code({ text, lang = '' }: Tokens.Code) {
      if (!lang.startsWith('bars')) return `<div class="snippet"><pre tabindex="0"><code>${escape(text)}</code></pre><button type="button" data-copy>Copy</button></div>`;
      const { title, rows } = chart(text);
      const most = Math.max(...rows.map((row) => row.size));
      // The longest bar leaves room for the longest number, so every bar keeps its true length beside the others.
      const room = Math.max(...rows.map((row) => row.shown.length));
      return `<figure class="${lang.trim()}" style="--room:${room}ch"><figcaption>${escape(title)}</figcaption><table>${rows.map(({ label, size, shown }) => `<tr><th scope="row">${escape(label)}</th><td><i style="--part:${(size / most).toFixed(3)}"></i><b>${escape(shown)}</b></td></tr>`).join('')}</table></figure>`;
    },
    table(this: { parser: { parseInline(tokens: Tokens.Generic[]): string } }, { header, rows }: Tokens.Table) {
      const cells = (row: Tokens.TableCell[], tag: string) => `<tr>${row.map(({ tokens, align }) => `<${tag}${align === 'right' ? ' class="n"' : ''}>${this.parser.parseInline(tokens)}</${tag}>`).join('')}</tr>`;
      return `<div class="sheet" tabindex="0"><table><thead>${cells(header, 'th')}</thead><tbody>${rows.map((row) => cells(row, 'td')).join('')}</tbody></table></div>`;
    },
    link({ href, tokens }: Tokens.Link) { return `<a href="${href.startsWith('/') ? process.env.BASE_PATH + href : href}">${this.parser.parseInline(tokens)}</a>`; },
    image({ href, text }: Tokens.Image) { return `<img class="shown" src="${href}" alt="${escape(text)}" height="24">`; },
  },
});
export const asHtml = ({ text }: Guide) => marked.parse(text, { async: false });

/** The guide as plain Markdown: full addresses, and charts as tables. */
export const asText = ({ title, text }: Guide) => `# ${title}\n\n${text
  .replace(/```bars[^\n]*\n([^]*?)\n```/g, (_, body: string) => { const { title, rows } = chart(body); return `| ${title} | |\n| --- | ---: |\n${rows.map(({ label, shown }) => `| ${label} | ${shown} |`).join('\n')}`; })
  .replace(/\]\(data:[^ ]+ "([^"]+)"\)/g, ']($1)')
  .replace(/\]\(\//g, `](${at('/')}`).trim()}\n`;
