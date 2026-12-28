import { RANKINGS } from '@/lib/lenses';
import { worldBoard } from '@/server/atlas';

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => RANKINGS.slice(1).map(({ key }) => ({ file: `${key}.json` }));
export const GET = async (_: Request, { params }: { params: Promise<{ file: string }> }) => Response.json(worldBoard((await params).file.replace('.json', '')));
