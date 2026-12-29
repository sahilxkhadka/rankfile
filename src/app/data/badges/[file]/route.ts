import { badges, countries } from '@/server/atlas';

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => countries().map(({ slug }) => ({ file: `${slug}.json` }));
/** What the badge function in worker/ draws from. */
export const GET = async (_: Request, { params }: { params: Promise<{ file: string }> }) => Response.json(badges((await params).file.replace('.json', '')));
