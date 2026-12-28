import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="min-h-16 border-t border-border flex flex-wrap items-center justify-between gap-4 px-6 lg:px-10 py-4 text-xs text-muted-foreground bg-background relative z-10">
      <span className="font-semibold">ApiVerse</span>
      <nav aria-label="Footer" className="flex flex-wrap gap-5">
        <Link className="hover:text-foreground" to="/marketplace">Marketplace</Link>
        <Link className="hover:text-foreground" to="/playground">Playground</Link>
        <Link className="hover:text-foreground" to="/learning">Learning Hub</Link>
      </nav>
    </footer>
  );
}
