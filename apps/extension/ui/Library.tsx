import { useRef, useState } from 'react';
import { BookOpen, Check, Laptop, Monitor, Search, Smartphone, Star, Tablet, Tv, Watch, X } from 'lucide-react';
import { Kubi } from './Kubi';
import { DeviceGlyph } from './DeviceGlyph';
import { catalog, categories, deviceLabel, groupProfiles, phoneGroups, type Category, type LibraryData, type Profile } from '../lib/library';

const categoryIcons: Record<Category, typeof Smartphone> = {
  Phone: Smartphone, Tablet, Foldable: BookOpen, Laptop, Monitor, TV: Tv, Watch,
};
const categoryTitles: Record<Category, string> = {
  Phone: 'Phones', Tablet: 'Tablets', Foldable: 'Foldables',
  Laptop: 'Laptops', Monitor: 'Monitors', TV: 'TVs', Watch: 'Watches',
};
const collections = ['All', 'Favorites', 'Recent'];

export function Library({ selected, width, height, library, choose, close, star }: {
  selected: string | null;
  width: number;
  height: number;
  library: LibraryData;
  choose: (device: Profile) => void;
  star: (id: string, value: boolean) => void;
  close: () => void;
}) {
  const resultsRef = useRef<HTMLDivElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [collection, setCollection] = useState('All');
  const [category, setCategory] = useState('');
  const [brand, setBrand] = useState('');
  const [sort, setSort] = useState('');

  const { favorites, recent } = library;
  const brands = [...new Set(catalog
    .filter(item => !category || item.category === category)
    .map(item => item.brand))].sort();
  const current = catalog.find(device => device.id === selected);
  const search = query.trim().toLowerCase().replace(/(\d)\s*[x×]\s*(?=\d)/g, '$1x');
  const terms = search.split(/\s+/);
  const results = catalog.filter(device => {
    if (collection === 'Favorites' && !favorites.includes(device.id)) return false;
    if (collection === 'Recent' && !recent.includes(device.id)) return false;
    if (category && category !== device.category || brand && brand !== device.brand) return false;
    const keywords = [device.brand, device.name, categoryTitles[device.category], device.width + 'x' + device.height];
    if (device.inner) keywords.push(device.inner.width + 'x' + device.inner.height);
    const text = keywords.join(' ').toLowerCase();
    return terms.every(term => text.includes(term));
  });
  if (sort === 'Name') results.sort((a, b) => deviceLabel(a).localeCompare(deviceLabel(b), 'en', { numeric: true }));
  else if (sort === 'Width') results.sort((a, b) => a.width - b.width || a.height - b.height);
  else if (collection === 'Recent') results.sort((a, b) => recent.indexOf(a.id) - recent.indexOf(b.id));
  else if (search) results.sort((a, b) => Number(b.name.toLowerCase() === search) - Number(a.name.toLowerCase() === search));

  const flat = !!search || !!sort || collection !== 'All';
  const groupByBrand = (category === 'Tablet' || category === 'Laptop') && !brand;
  const groups: { key: string; title: string; Icon?: typeof Smartphone; items: Profile[] }[] = [];
  if (flat) {
    if (results.length) groups.push({ key: 'flat', title: '', items: results });
  } else if (groupByBrand) {
    const map = groupProfiles(results, item => item.brand);
    for (const [name, list] of map) groups.push({ key: name, title: name, items: list });
  } else {
    for (const cat of categories) {
      const list = results.filter(item => item.category === cat);
      if (cat === 'Phone' && !brand && list.length) {
        for (const [name, phones] of phoneGroups(list)) {
          const title = name === 'Apple' ? 'iPhone' : name === 'Google' ? 'Google Pixel' : name;
          groups.push({ key: 'phone-' + name, title, Icon: Smartphone, items: phones });
        }
      } else if (list.length) groups.push({ key: cat, title: categoryTitles[cat], Icon: categoryIcons[cat], items: list });
    }
  }

  function reset(next: string) {
    setCollection(next);
    setQuery('');
    setCategory('');
    setBrand('');
    setSort('');
  }

  return <aside aria-label="Device library" className="library">
    <div className="library-head">
      <div className="library-title">
        <h2>Devices <span className="count" role="status">{results.length}</span></h2>
        <button type="button" title="Close library" aria-label="Close library" onClick={close}><X aria-hidden="true" /></button>
      </div>
      <p className="active-profile">
        <span>{current ? deviceLabel(current) : 'Custom size'}</span>
        <small>{width} × {height} CSS px</small>
      </p>
      <div className="filters" role="group" aria-label="Device collections">
        {collections.map(item => <button type="button" key={item} aria-pressed={item === collection}
          onClick={() => { if (item !== collection) reset(item); }}>{item}</button>)}
      </div>
      <div className="library-controls">
        <label className="search">
          <Search aria-hidden="true" />
          <input ref={searchInput} autoFocus type="search" aria-label="Search devices" value={query} placeholder="Model, brand or size"
            onKeyDown={event => {
              if (event.key !== 'ArrowDown' || !results.length || event.nativeEvent.isComposing) return;
              event.preventDefault();
              resultsRef.current?.querySelector<HTMLButtonElement>('.device-card')?.focus();
            }}
            onChange={event => setQuery(event.target.value)} />
        </label>
        <select aria-label="Device type" value={category} onChange={event => {
          const next = event.target.value;
          setCategory(next);
          if (brand && next && !catalog.some(item => item.category === next && item.brand === brand)) setBrand('');
        }}>
          <option value="">All types</option>
          {categories.map(item => <option key={item}>{item}</option>)}
        </select>
        <select aria-label="Brand" value={brand} onChange={event => setBrand(event.target.value)}>
          <option value="">All brands</option>
          {brands.map(item => <option key={item}>{item}</option>)}
        </select>
        <select aria-label="Sort by" value={sort} onChange={event => setSort(event.target.value)}>
          <option value="">{collection === 'Recent' ? 'Latest' : 'Default'}</option>
          <option>Name</option><option>Width</option>
        </select>
      </div>
    </div>
    <div ref={resultsRef} className="results" key={[brand, category, search, collection, sort].join(':')}>
      {groups.map(group => <section className="device-group" key={group.key}>
        {group.title && <h3 className="group-heading">
          {group.Icon && <group.Icon aria-hidden="true" />}
          <span>{group.title}</span>
          <span className="count">{group.items.length}</span>
        </h3>}
        <div className="device-grid">
          {group.items.map(device => {
            const isSelected = selected === device.id;
            const favorite = favorites.includes(device.id);
            const sizeText = device.inner
              ? `${device.width} by ${device.height}, open ${device.inner.width} by ${device.inner.height} CSS pixels`
              : `${device.width} by ${device.height} CSS pixels`;
            const label = deviceLabel(device);
            const showBrand = device.brand !== 'Generic' && !label.startsWith(device.brand);
            return <div className="device-tile" key={device.id}
              data-selected={isSelected || undefined} data-favorite={favorite || undefined}>
              <button type="button" className="device-card" aria-pressed={isSelected}
                aria-label={`${label}${showBrand ? ', ' + device.brand : ''}, ${sizeText}`}
                onClick={() => choose(device)}>
                <DeviceGlyph device={device} />
                <span className="device-name">{label}</span>
                <span className="device-size">{device.width} × {device.height}</span>
                {device.inner && <span className="device-open-size">Open {device.inner.width}×{device.inner.height}</span>}
              </button>
              <button type="button" className="tile-btn tile-star"
                aria-label={(favorite ? 'Remove favorite ' : 'Favorite ') + label}
                aria-pressed={favorite} title={favorite ? 'Remove favorite' : 'Add favorite'}
                onClick={event => {
                  if (collection === 'Favorites' && favorite) {
                    const tile = event.currentTarget.closest('.device-tile');
                    const next = tile?.nextElementSibling ?? tile?.previousElementSibling;
                    (next?.querySelector<HTMLButtonElement>('.tile-star') ?? searchInput.current)?.focus();
                  }
                  star(device.id, !favorite);
                }}>
                <Star aria-hidden="true" fill={favorite ? 'currentColor' : 'none'} />
              </button>
              {isSelected && <span className="tile-check" aria-hidden="true"><Check /></span>}
            </div>;
          })}
        </div>
      </section>)}
      {!results.length && <div className="empty">
        <Kubi pose="searching" />
        <p role="status">No devices found</p>
        <p>{collection === 'Favorites' && !favorites.length ? 'Select the star on a device card to pin it here.'
          : collection === 'Recent' && !recent.length ? 'Your last ten selections appear here.'
          : 'Try another model, brand or size.'}</p>
        <button type="button" className="apply" onClick={() => { reset('All'); searchInput.current?.focus(); }}>Show all devices</button>
      </div>}
    </div>
  </aside>;
}
