import { asText, guide, guides } from '@/server/guides';

// The guides as Markdown, for assistants.
export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => guides().map(({ slug }) => ({ file: `${slug}.md` }));
export const GET = async (_: Request, { params }: { params: Promise<{ file: string }> }) => new Response(asText(guide((await params).file.replace('.md', ''))), { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
