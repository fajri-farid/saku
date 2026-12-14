import { ArrowUpRight, X } from 'lucide-react';
import lockup from '../assets/kubi/lockup.svg?inline';
import { Kubi } from './Kubi';

const repo = 'https://github.com/fajri-farid/saku';
const contacts = [
  ['LinkedIn', 'https://www.linkedin.com/in/muhfajrifarid/'],
  ['Instagram', 'https://www.instagram.com/fajri_farid/'],
  ['TikTok', 'https://www.tiktok.com/@fajri_farid'],
  ['Email', 'mailto:hi@fajrifarid.com'],
] as const;

function Link({ label, href }: { label: string; href: string }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{label}<ArrowUpRight aria-hidden="true" /></a>;
}

export function About({ close }: { close: () => void }) {
  return <aside className="about" aria-label="About Saku">
    <header>
      <h2><img src={lockup} alt="Saku" width="112" height="32" /></h2>
      <small>v{browser.runtime.getManifest().version}</small>
      <button autoFocus aria-label="Close about" onClick={close}><X /></button>
    </header>
    <div className="about-intro">
      <p>Preview your site on phone and tablet screens in this tab.</p>
      <Kubi pose="hello" />
    </div>
    <div className="project-links">
      <Link label="View on GitHub" href={repo} />
      <Link label="Report an issue" href={repo + '/issues'} />
    </div>
    <footer>
      <p>Made by <Link label="Fajri Farid" href="https://fajrifarid.com" /></p>
      <div className="contact-links">
        {contacts.map(([label, href]) => <Link key={label} label={label} href={href} />)}
      </div>
    </footer>
  </aside>;
}
