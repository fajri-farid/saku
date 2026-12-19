export const options = {
  toolbar: { dynamic: 'Dynamic', expanded: 'Expanded', minimized: 'Minimized' },
  appearance: { auto: 'Match page', light: 'Light', dark: 'Dark' },
};

export type Simulation = { [Key in keyof typeof options]: keyof typeof options[Key] };

export const defaults: Simulation = {
  toolbar: 'dynamic', appearance: 'auto',
};

export function restoreSimulation(raw: Partial<Simulation>): Simulation {
  function read<K extends keyof Simulation>(key: K): Simulation[K] {
    const value = raw[key];
    return typeof value === 'string' && Object.hasOwn(options[key], value) ? value : defaults[key];
  }
  return { toolbar: read('toolbar'), appearance: read('appearance') };
}

// Track accumulated travel in one direction. Ignore the scroll clamp caused
// by growing the viewport at the end of a document.
export function toolbarScroll(start: number) {
  let origin = start;
  let previous = start;
  return (top: number, limit: number, minimized: boolean) => {
    const movedDown = top > previous;
    if (movedDown === minimized || top === previous) origin = top;
    previous = top;
    if (top <= 0) return false;
    if (minimized && top >= limit - 1) {
      origin = top;
      return true;
    }
    if (Math.abs(top - origin) < 24) return minimized;
    origin = top;
    return movedDown;
  };
}
