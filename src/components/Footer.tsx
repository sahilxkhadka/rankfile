import { Link } from 'react-router';
import { useIndex } from '../lib/data';

export function Footer() {
  const { updatedAt } = useIndex();
  return (
    <footer className="footer">
      <p>Wander GitRank is open source and built on GitHub's public data.{updatedAt && ` Last refreshed ${new Date(updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}.`}</p>
      <p><Link to="/method">How ranking works</Link> <a href="https://github.com/sahilxkhadka/wander-gitrank">Source and Markdown rankings</a> <Link to="/method#opt-out">Leave the rankings</Link></p>
    </footer>
  );
}
