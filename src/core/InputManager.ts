import { KEY_BINDINGS, PREVENT_DEFAULT_CODES, type Action } from '../config/Controls';

type Listener = () => void;

/**
 * Keyboard → action state. Tracks held actions and per-frame edge presses.
 * Multiple physical keys can map to one action; an action is "down" while any of its keys is down.
 */
export class InputManager {
  private codesDown = new Set<string>();
  private pressed = new Set<Action>();
  private firstInputListeners: Listener[] = [];
  private hadFirstInput = false;

  install(target: Window = window): void {
    target.addEventListener('keydown', this.onKeyDown);
    target.addEventListener('keyup', this.onKeyUp);
    target.addEventListener('blur', this.onBlur);
    // Pointer/touch also counts as a first-input gesture (audio unlock).
    target.addEventListener('pointerdown', this.onPointer, { once: false });
  }

  private onPointer = (): void => {
    this.fireFirstInput();
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    const action = KEY_BINDINGS[e.code];
    if (PREVENT_DEFAULT_CODES.has(e.code)) e.preventDefault();
    this.fireFirstInput();
    if (!action) return;
    if (e.repeat) return;
    const wasDown = this.isDown(action);
    this.codesDown.add(e.code);
    if (!wasDown) this.pressed.add(action);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.codesDown.delete(e.code);
  };

  private onBlur = (): void => {
    this.codesDown.clear();
    this.pressed.clear();
  };

  private fireFirstInput(): void {
    if (this.hadFirstInput) return;
    this.hadFirstInput = true;
    for (const l of this.firstInputListeners) l();
    this.firstInputListeners = [];
  }

  onFirstInput(cb: Listener): void {
    if (this.hadFirstInput) cb();
    else this.firstInputListeners.push(cb);
  }

  isDown(action: Action): boolean {
    for (const code in KEY_BINDINGS) {
      if (KEY_BINDINGS[code] === action && this.codesDown.has(code)) return true;
    }
    return false;
  }

  /** True only on the frame the action was first pressed. */
  justPressed(action: Action): boolean {
    return this.pressed.has(action);
  }

  /** Clear per-frame edge state. Call once at the end of each update tick. */
  endFrame(): void {
    this.pressed.clear();
  }
}
