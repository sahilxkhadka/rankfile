import { projectRows } from '@/server/projects';

export const dynamic = 'force-static';
export const GET = () => Response.json(projectRows());
