// Action enum + physical-key bindings (FEATURES §11).

export type Action =
  | 'left'
  | 'right'
  | 'jump'
  | 'light'
  | 'heavy'
  | 'block'
  | 'charge'
  | 'rage'
  | 'pause'
  | 'up'
  | 'down'
  | 'confirm'
  | 'back'
  | 'mute';

// Map: KeyboardEvent.code → Action. Multiple codes can map to the same action.
export const KEY_BINDINGS: Record<string, Action> = {
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
  Space: 'jump',
  KeyW: 'jump',
  KeyJ: 'light',
  KeyK: 'heavy',
  ControlLeft: 'block',
  ControlRight: 'block',
  ShiftLeft: 'charge',
  ShiftRight: 'charge',
  KeyQ: 'rage',
  Escape: 'pause',
  KeyP: 'pause',
  ArrowUp: 'up',
  ArrowDown: 'down',
  Enter: 'confirm',
  NumpadEnter: 'confirm',
  Backspace: 'back',
  KeyM: 'mute',
};

// Codes we always preventDefault on (avoid page scroll / browser shortcuts during play).
export const PREVENT_DEFAULT_CODES = new Set([
  'Space',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'KeyJ',
  'KeyK',
  'KeyQ',
  'ControlLeft',
  'ShiftLeft',
  'Enter',
]);
