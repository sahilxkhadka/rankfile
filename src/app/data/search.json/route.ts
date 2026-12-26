import { searchIndex } from '@/server/atlas';

export const dynamic = 'force-static';
export const GET = () => Response.json(searchIndex());
