import { Link } from 'react-router';
import { useIndex } from '../lib/data';

export function Footer() {
  const { updatedAt } = useIndex();
  return (
    <footer className="footer">
      <p>Wander GitRank is open source and built on GitHub's public data.{updatedAt && ` Last refreshed ${new Date(updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}.`}</p>
      <p><Link to="/how">How it works</Link> <Link to="/how#join">Add yourself</Link> <Link to="/how#opt-out">Remove yourself</Link> <a href="https://github.com/sahilxkhadka/wander-gitrank">GitHub repository</a></p>
    </footer>
  );
}
