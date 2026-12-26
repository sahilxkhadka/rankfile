import { countries, rowsOf } from '@/server/atlas';

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => countries().map(({ slug }) => ({ file: `${slug}.json` }));
export const GET = async (_: Request, { params }: { params: Promise<{ file: string }> }) => Response.json(rowsOf((await params).file.replace('.json', '')));
