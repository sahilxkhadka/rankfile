import { Face } from '@/components/Face';

/** The first few people on a project, one leaning on the next. */
export const Faces = ({ people, size = 34 }: { people: [login: string, id: number][]; size?: number }) => (
  <span className="faces">{people.map(([login, id]) => <Face key={login} id={id} login={login} size={size} />)}</span>
);
