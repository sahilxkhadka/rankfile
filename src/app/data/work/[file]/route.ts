import { countries } from '@/server/atlas';
import { workIn } from '@/server/projects';

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => countries().map(({ slug }) => ({ file: `${slug}.json` }));
export const GET = async (_: Request, { params }: { params: Promise<{ file: string }> }) => Response.json(workIn().get((await params).file.replace('.json', '')));
