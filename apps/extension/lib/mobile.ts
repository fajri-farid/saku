import type { viewport } from './viewport';

export type KeyboardMode = 'off' | 'focus' | 'always';
export type Layout = 'text' | 'email' | 'url' | 'search' | 'numeric' | 'decimal' | 'tel' | 'multiline';
export type KeyboardStyle = 'ios' | 'classic' | 'ipados' | 'samsung' | 'galaxy-tab' | 'pixel' | 'android';

export interface KeyCap {
  id: string;
  label?: string;
  sub?: string;
  role?: 'char' | 'mod' | 'space' | 'action' | 'shift' | 'delete' | 'globe' | 'emoji' | 'dismiss' | 'spacer';
}

const telLetters: Record<string, string> = {
  '1': '\u00A0', '2': 'ABC', '3': 'DEF', '4': 'GHI', '5': 'JKL', '6': 'MNO', '7': 'PQRS', '8': 'TUV', '9': 'WXYZ', '0': '+',
};

function char(label: string, id = label, sub?: string): KeyCap {
  return sub ? { id, label, sub, role: 'char' } : { id, label, role: 'char' };
}

function mod(id: string, label?: string, role: KeyCap['role'] = 'mod'): KeyCap {
  return label ? { id, label, role } : { id, role };
}

function chars(letters: string): KeyCap[] {
  return [...letters].map(letter => char(letter));
}

// Only inspect control metadata. Never read the contents of an editable field.
export function keyboardLayout(type: string, mode: string): Layout | null {
  if (mode === 'none' || !['text', 'search', 'url', 'email', 'password', 'tel', 'number', 'textarea'].includes(type)) {
    return null;
  }
  switch (mode) {
    case 'numeric': case 'decimal': case 'email': case 'url': case 'search': case 'tel': case 'text':
      return mode;
  }
  switch (type) {
    case 'number': return 'numeric';
    case 'textarea': return 'multiline';
    case 'email': case 'search': case 'url': case 'tel': return type;
    default: return 'text';
  }
}

export type Screen = ReturnType<typeof viewport>;

export function keyboardStyle(screen: Pick<Screen, 'model' | 'profile' | 'name' | 'body'> & { fold?: Screen['fold'] }): KeyboardStyle {
  if (screen.body === 'classic') return 'classic';
  if (screen.model.apple) return screen.model.tablet || !!screen.fold ? 'ipados' : 'ios';
  if (screen.profile === 'samsung') return screen.model.tablet || !!screen.fold ? 'galaxy-tab' : 'samsung';
  if (screen.name.startsWith('Pixel')) return 'pixel';
  return 'android';
}

export function isNumberPad(layout: Layout) {
  return layout === 'numeric' || layout === 'decimal' || layout === 'tel';
}

export function keyboardRows(style: KeyboardStyle, layout: Layout): KeyCap[][] {
  const iphone = style === 'ios' || style === 'classic';
  const apple = iphone || style === 'ipados';
  const galaxy = style === 'samsung' || style === 'galaxy-tab';
  if (isNumberPad(layout)) {
    const digit = (value: string) => char(value, value, layout === 'tel' ? telLetters[value] : undefined);
    if (apple) {
      const bottomLeft = layout === 'decimal' ? char('.') : layout === 'tel' ? mod('sym', '+*#') : mod('empty-l', undefined, 'spacer');
      return [
        [digit('1'), digit('2'), digit('3')],
        [digit('4'), digit('5'), digit('6')],
        [digit('7'), digit('8'), digit('9')],
        [bottomLeft, digit('0'), mod('delete', undefined, 'delete')],
      ];
    }
    const right1 = char('-');
    const right2 = layout === 'tel' ? char('+') : layout === 'decimal' ? char(',') : char('.');
    const bottomLeft = layout === 'tel' ? char('*') : mod('empty-l', undefined, 'spacer');
    const bottomRight = layout === 'tel' ? char('#') : layout === 'decimal' ? char('.') : char(',');
    return [
      [digit('1'), digit('2'), digit('3'), right1],
      [digit('4'), digit('5'), digit('6'), right2],
      [digit('7'), digit('8'), digit('9'), mod('delete', undefined, 'delete')],
      [bottomLeft, digit('0'), bottomRight, mod('action', undefined, 'action')],
    ];
  }

  const actionLabel = apple
    ? (layout === 'search' ? 'search' : layout === 'url' ? 'go' : 'return')
    : undefined;
  const actionKey = mod('action', actionLabel, 'action');
  const spaceLabel = apple ? 'space' : galaxy || style === 'pixel' ? 'English' : '';
  const spaceKey = mod('space', spaceLabel, 'space');

  if (style === 'ipados') {
    const extras = layout === 'email' ? [char('@')] : layout === 'url' ? [char('/')] : [];
    return [
      [mod('tab', 'tab'), ...chars('qwertyuiop'), mod('delete', undefined, 'delete')],
      [mod('caps', 'caps lock'), ...chars('asdfghjkl'), actionKey],
      [mod('shift', undefined, 'shift'), ...chars('zxcvbnm'), char(','), char('.'), mod('shift-r', undefined, 'shift')],
      [mod('sym', '.?123'), mod('globe', undefined, 'globe'), spaceKey, ...extras, mod('sym-r', '.?123'), mod('dismiss', undefined, 'dismiss')],
    ];
  }

  if (iphone) {
    const extras = layout === 'email' ? [char('@'), char('.')] : layout === 'url' ? [char('.'), char('/')] : [];
    return [
      chars('qwertyuiop'),
      chars('asdfghjkl'),
      [mod('shift', undefined, 'shift'), ...chars('zxcvbnm'), mod('delete', undefined, 'delete')],
      [mod('sym', '123'), style === 'classic' ? mod('globe', undefined, 'globe') : mod('emoji', undefined, 'emoji'),
        spaceKey, ...extras, actionKey],
    ];
  }

  if (galaxy) {
    const numbers = chars('1234567890');
    if (style === 'galaxy-tab') {
      const extras = layout === 'email' ? [char('@')] : layout === 'url' ? [char('/')] : [];
      return [
        [...numbers, mod('delete', undefined, 'delete')],
        [mod('tab', 'Tab'), ...chars('qwertyuiop')],
        [mod('caps', 'Caps Lock'), ...chars('asdfghjkl'), actionKey],
        [mod('shift', undefined, 'shift'), ...chars('zxcvbnm'), char(','), char('.'), mod('shift-r', undefined, 'shift')],
        [mod('sym', '!#1'), mod('globe', undefined, 'globe'), spaceKey, ...extras, mod('sym-r', '!#1')],
      ];
    }
    const leftExtra = layout === 'email' ? char('@') : layout === 'url' ? char('/') : char(',');
    return [
      numbers,
      chars('qwertyuiop'),
      chars('asdfghjkl'),
      [mod('shift', undefined, 'shift'), ...chars('zxcvbnm'), mod('delete', undefined, 'delete')],
      [mod('sym', '!#1'), leftExtra, spaceKey, char('.'), actionKey],
    ];
  }

  // Pixel (Material You Gboard) and classic Android Gboard (Xiaomi, vivo)
  const leftPunct = layout === 'email' ? char('@') : layout === 'url' ? char('/') : char(',');
  const utilityKey = style === 'pixel'
    ? (layout === 'email' || layout === 'url' ? [] : [mod('emoji', undefined, 'emoji')])
    : (layout === 'email' || layout === 'url' ? [] : [mod('globe', undefined, 'globe')]);
  return [
    [...'qwertyuiop'].map((letter, index) => char(letter, letter, String((index + 1) % 10))),
    chars('asdfghjkl'),
    [mod('shift', undefined, 'shift'), ...chars('zxcvbnm'), mod('delete', undefined, 'delete')],
    [mod('sym', '?123'), leftPunct, ...utilityKey, spaceKey, char('.'), actionKey],
  ];
}

// Estimated CSS row pitches include the gap after each key. A phone in
// landscape needs shorter rows even when its horizontal space increases.
const pitches: Record<KeyboardStyle, [portrait: number, landscape: number]> = {
  ios: [59, 38], classic: [54, 36], ipados: [78, 65],
  samsung: [50, 32], 'galaxy-tab': [67, 56], pixel: [59, 39], android: [56, 37],
};

function dockHeight(screen: Screen, layout: Layout) {
  const style = keyboardStyle(screen);
  const { landscape, model, displayHeight, displayWidth, inset } = screen;
  const tabletLike = model.tablet || !!screen.fold;
  const widePhone = landscape && !tabletLike;
  const pitch = pitches[style][landscape ? 1 : 0];
  const numberRow = (style === 'samsung' || style === 'galaxy-tab') && !isNumberPad(layout);
  const toolbar = widePhone ? 32 : tabletLike ? 50 : 44;
  const base = model.apple ? (style === 'ios' && !landscape ? 61 : inset.gesture + 8) : inset.gesture + 6;
  const scale = tabletLike ? 1 : Math.max(.94, Math.min(1.06, Math.min(displayWidth, displayHeight) / 402));
  const rows = Math.round(pitch * scale * (numberRow ? 4.8 : 4));
  return Math.min(toolbar + rows + base, Math.floor(displayHeight * (widePhone ? .6 : .54)));
}

export function mobileBounds(screen: Screen, keyboard: Layout | null) {
  const { displayHeight, inset, bottom, height, system } = screen;
  const top = inset.status + (bottom ? 0 : inset.address);
  const keyboardHeight = system && keyboard ? dockHeight(screen, keyboard) : 0;
  // Keyboard and bottom controls share the same edge. Count their union once.
  const visible = Math.min(height, displayHeight - top - keyboardHeight);
  return { top, visible, keyboardHeight, bottom: displayHeight - top - visible };
}
