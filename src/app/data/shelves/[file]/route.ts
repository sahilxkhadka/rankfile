import { project, shelves } from '@/server/projects';

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => [...shelves().keys()].map((letter) => ({ file: `${letter}.json` }));
export const GET = async (_: Request, { params }: { params: Promise<{ file: string }> }) => {
  const shelf = shelves().get((await params).file.replace('.json', '')) ?? [];
  return Response.json(Object.fromEntries(shelf.map(({ name }) => [name.toLowerCase(), project(name)])));
};
