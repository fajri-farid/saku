import { useEffect, useState } from 'react';

const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });

// Decorative indicators never read network, carrier or battery information.
function Indicators({ apple }: { apple: boolean }) {
  if (!apple) return <svg className="indicators" width="52" height="18" viewBox="0 0 52 18">
    <path d="M1 5Q9 -1 17 5L9 16Z M20 16L34 2V16Z" />
    <path d="M41 3h2V1h4v2h2v13h-8Z" />
    <path d="M42 4h6v2h-6Z" fill="white" />
  </svg>;
  return <svg className="indicators" width="76" height="16" viewBox="0 0 76 16">
    {[5, 8, 11, 14].map((height, index) =>
      <rect key={height} x={index * 5} y={15 - height} width="3.6" height={height} rx="1" />)}
    <path d="M25 5Q34 -3 43 5L41 7Q34 1 27 7Z M28 8Q34 2.6 40 8L38 10Q34 6.6 30 10Z M31 11Q34 8.4 37 11L34 14.5Z" />
    <rect x="49.5" y="1.5" width="23.5" height="13" rx="4" fill="none" stroke="currentColor" opacity=".45" />
    <rect x="50" y="2" width="19" height="12" rx="3" />
    <text x="60" y="11.6" textAnchor="middle" fontSize="10" fontWeight="750" fill="var(--bar-bg)">82</text>
    <path d="M74.5 5.5Q78 8 74.5 10.5Z" opacity=".55" />
  </svg>;
}

export function SystemStatus({ apple, height }: {
  apple: boolean; height: number;
}) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setTimeout(() => setNow(new Date()), 60000 - Date.now() % 60000);
    return () => clearTimeout(timer);
  }, [now]);
  return <div className="status" aria-hidden="true" style={{ height }}>
    <span>{clock.format(now)}</span>
    <Indicators apple={apple} />
  </div>;
}
