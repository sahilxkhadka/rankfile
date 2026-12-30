/** Where the site lives. Search engines and link previews need full addresses. */
export const SITE = process.env.SITE_URL!;
export const REPO = 'https://github.com/sahilxkhadka/rankfile';
export const at = (path: string) => `${SITE}${path}`;

/** Where someone's page is. People without one of their own share a page, which is told who to show. */
export const devPath = (country: string, { login, late }: { login: string; late?: boolean }) => (late ? `/dev/?of=${country}/${login}` : `/dev/${country}/${login}/`);

/** Where a project's page is. Most are built ahead, the `late` ones share a page and are named after the "?". */
export const projectPath = (name: string, late?: boolean | 1) => (late ? `/project/?of=${name}` : `/project/${name}/`);
/** The data file that a late project is in. */
export const shelfOf = (name: string) => name[0].toLowerCase();

type Crumb = [path: string, name: string];
export const breadcrumbs = (trail: Crumb[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(([path, name], i) => ({ '@type': 'ListItem', position: i + 1, name, item: at(path) })),
});

/** Facts about the page in the form search engines read. */
export const StructuredData = ({ graph }: { graph: object[] }) => (
  <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c') }} />
);
