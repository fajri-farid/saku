import { useRef, useState } from 'react';
import { Check, Search, Smartphone, Tablet, X } from 'lucide-react';
import { Kubi } from './Kubi';
import { geometry } from '../lib/hardware';
import { devices } from '../lib/devices';

export function Library({ selected, choose, close }: {
  selected: string | null;
  choose: (id: string) => void;
  close: () => void;
}) {
  const searchInput = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [brandFilter, setBrandFilter] = useState('');
  const search = query.trim().toLowerCase().replace(/(\d)\s*[x×]\s*(?=\d)/g, '$1x');
  const terms = search.split(/\s+/);
  const results = devices.filter(device => {
    const keywords = [device.brand, device.name, device.category + 's', device.width + 'x' + device.height];
    const text = keywords.join(' ').toLowerCase();
    return (!brandFilter || brandFilter === device.brand) && (category === 'All' || category === device.category)
      && terms.every(term => text.includes(term));
  }).sort((a, b) => Number(b.name.toLowerCase() === search) - Number(a.name.toLowerCase() === search));
  const current = devices.find(device => device.id === selected);
  const brands = [...new Set(results.map(device => device.brand))];

  return <aside aria-label="Device library" className="library">
    <div className="library-head">
      <div className="flex items-center justify-between">
        <h2>Devices <span className="count" role="status">{results.length}</span></h2>
        <button title="Close library" aria-label="Close library" onClick={close}><X /></button>
      </div>
      <p className="active-profile">{current?.name ?? 'Custom size'}
        {current && <small>{current.width} × {current.height} px</small>}
      </p>
      <label className="search">
        <Search />
        <input ref={searchInput} autoFocus type="search" aria-label="Search devices" value={query} placeholder="Model, brand or size"
          onChange={event => setQuery(event.target.value)} />
      </label>
      <div className="filters">
        {['All', 'Phone', 'Tablet'].map(item =>
          <button key={item} aria-pressed={item === category} onClick={() => setCategory(item)}>
            {item === 'Phone' && <Smartphone />}{item === 'Tablet' && <Tablet />}
            {item === 'All' ? item : item + 's'}
          </button>)}
        <select aria-label="Brand" value={brandFilter} onChange={e => setBrandFilter(e.target.value)}>
          <option value="">All brands</option>
          {[...new Set(devices.map(d => d.brand))].map(brand => <option key={brand}>{brand}</option>)}
        </select>
      </div>
    </div>
    <div className="results" key={results.length ? [brandFilter, category, search].join(':') : 'empty'}>
      {brands.map(brand => <section key={brand}>
        <h3>{brand} <span>{results.filter(item => item.brand === brand).length}</span></h3>
        {results.filter(device => device.brand === brand).map(device => {
          const { cutout, smallNotch } = geometry(device);
          return <button className="device" title={device.name + ' · ' + device.width + ' × ' + device.height + ' CSS px'} key={device.id} aria-pressed={selected === device.id}
            onClick={() => choose(device.id)}>
            <i className={'mini ' + (cutout === 'none' ? device.body : cutout)} data-small={smallNotch} aria-hidden="true"
              style={{ aspectRatio: device.width + ' / ' + device.height }} />
            <span>{device.name}<small>{device.width} × {device.height}</small></span>
            {selected === device.id && <Check className="check" />}
          </button>;
        })}
      </section>)}
      {!results.length && <div className="empty">
        <Kubi pose="searching" />
        <p role="status">No devices found</p>
        <p>Try a different model, brand or screen size.</p>
        <button className="apply" onClick={() => { setQuery(''); setCategory('All'); setBrandFilter(''); searchInput.current?.focus(); }}>Clear filters</button>
      </div>}
    </div>
  </aside>;
}
