import { Container, Graphics } from 'pixi.js';

export type WeaponType = 'spear' | 'sword' | 'club' | 'bow';

export type PoseState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'jump'
  | 'fall'
  | 'light'
  | 'heavy'
  | 'block'
  | 'hurt'
  | 'dead';

export type HeadType = 'human' | 'bull' | 'cyclops';

export interface RigOptions {
  /** target visual height in world px (rig drawn in 100-unit space, then scaled) */
  visualHeight: number;
  skin: number;
  body: number;
  trim: number;
  weapon: WeaponType;
  shield: boolean;
  cape?: number;
  crest?: number;
  headType?: HeadType;
}

export interface PoseInput {
  state: PoseState;
  /** cyclic walk/run phase 0..1 */
  phase: number;
  /** seconds elapsed (idle bob etc.) */
  t: number;
  /** 0..1 progress through the current attack */
  attack01: number;
  facing: 1 | -1;
}

/**
 * A parametric humanoid drawn in a 100-unit space (feet at y=0, head near y=-100),
 * scaled to visualHeight. pose() animates limbs procedurally — no sprite sheets.
 */
export class CharacterRig extends Container {
  private backLeg = new Container();
  private frontLeg = new Container();
  private backArm = new Container();
  private frontArm = new Container();
  private torso = new Container();
  private head = new Container();
  private cape?: Graphics;
  private readonly opts: RigOptions;

  constructor(opts: RigOptions) {
    super();
    this.opts = opts;

    const { body, trim, skin } = opts;

    // Cape (behind everything) for caped characters.
    if (opts.cape !== undefined) {
      this.cape = new Graphics();
      this.cape.position.set(0, -66);
      this.addChild(this.cape);
    }

    // Back limbs (drawn first → behind torso).
    this.buildLeg(this.backLeg, body, true);
    this.backLeg.position.set(-4, -38);
    this.addChild(this.backLeg);

    this.buildArm(this.backArm, skin, trim, true);
    this.backArm.position.set(-2, -66);
    this.addChild(this.backArm);

    // Torso.
    this.buildTorso(this.torso, body, trim);
    this.addChild(this.torso);

    // Front limbs.
    this.buildLeg(this.frontLeg, body, false);
    this.frontLeg.position.set(4, -38);
    this.addChild(this.frontLeg);

    this.buildHead(this.head, skin, trim, opts.crest);
    this.head.position.set(0, -82);
    this.addChild(this.head);

    this.buildArm(this.frontArm, skin, trim, false);
    this.frontArm.position.set(2, -66);
    this.addChild(this.frontArm);

    const scale = opts.visualHeight / 100;
    this.scale.set(scale);
  }

  private buildLeg(c: Container, color: number, back: boolean): void {
    const g = new Graphics();
    const shade = back ? darken(color, 0.7) : color;
    g.roundRect(-6, 0, 12, 40, 5).fill({ color: shade });
    // shin guard
    g.roundRect(-6, 24, 12, 14, 4).fill({ color: this.opts.trim });
    c.addChild(g);
    c.pivot.set(0, 0);
  }

  private buildArm(c: Container, skin: number, trim: number, back: boolean): void {
    const g = new Graphics();
    const shade = back ? darken(skin, 0.8) : skin;
    g.roundRect(-5, 0, 10, 26, 4).fill({ color: shade });
    // pauldron
    g.circle(0, 2, 7).fill({ color: trim });
    c.addChild(g);

    const isWeaponArm = back; // weapon in back hand, shield in front hand (when facing right)
    if (isWeaponArm) {
      const w = new Graphics();
      this.drawWeapon(w);
      w.position.set(0, 24);
      c.addChild(w);
    } else if (this.opts.shield) {
      const s = new Graphics();
      s.circle(0, 0, 16).fill({ color: this.opts.trim });
      s.circle(0, 0, 16).stroke({ color: darken(this.opts.trim, 0.6), width: 3 });
      s.circle(0, 0, 5).fill({ color: darken(this.opts.trim, 0.5) });
      s.position.set(6, 22);
      c.addChild(s);
    } else if (this.opts.weapon === 'bow') {
      // archer holds the bow in the front hand
      const bow = new Graphics();
      bow.moveTo(0, -16).quadraticCurveTo(16, 0, 0, 16).stroke({ color: 0x6b4a2a, width: 3 });
      bow.moveTo(0, -16).lineTo(0, 16).stroke({ color: 0xeeeeee, width: 1 });
      bow.position.set(6, 22);
      c.addChild(bow);
    }
  }

  private drawWeapon(g: Graphics): void {
    switch (this.opts.weapon) {
      case 'spear':
        g.roundRect(-2, -6, 4, 56, 2).fill({ color: 0x6b4a2a });
        g.moveTo(0, 50).lineTo(-5, 40).lineTo(5, 40).fill({ color: this.opts.trim });
        break;
      case 'sword':
        g.roundRect(-2.5, 0, 5, 34, 1).fill({ color: 0xd7dde3 });
        g.roundRect(-7, -2, 14, 4, 1).fill({ color: this.opts.trim }); // crossguard
        break;
      case 'club':
        g.roundRect(-3, 0, 6, 22, 2).fill({ color: 0x6b4a2a });
        g.roundRect(-9, 18, 18, 18, 5).fill({ color: 0x4a4a4a });
        break;
      case 'bow':
        // weapon arm empty for bow type
        break;
    }
  }

  private buildTorso(c: Container, body: number, trim: number): void {
    const g = new Graphics();
    g.roundRect(-15, -44, 30, 44, 6).fill({ color: body });
    // chest trim
    g.roundRect(-15, -44, 30, 8, 3).fill({ color: trim });
    // belt
    g.roundRect(-15, -10, 30, 6, 2).fill({ color: darken(trim, 0.7) });
    c.addChild(g);
    c.position.set(0, -38);
  }

  private buildHead(c: Container, skin: number, trim: number, crest?: number): void {
    const headType = this.opts.headType ?? 'human';
    const g = new Graphics();

    if (headType === 'bull') {
      // Minotaur: bull skull + horns + snout
      g.circle(0, 0, 13).fill({ color: skin });
      g.roundRect(-4, 2, 8, 12, 3).fill({ color: darken(skin, 0.85) }); // snout
      g.circle(-5, 9, 1.6).fill({ color: 0x1a1a1a });
      g.circle(5, 9, 1.6).fill({ color: 0x1a1a1a });
      g.moveTo(-11, -6).quadraticCurveTo(-22, -14, -18, -2).quadraticCurveTo(-14, -6, -10, -2).fill({
        color: 0xe8e0cf,
      }); // left horn
      g.moveTo(11, -6).quadraticCurveTo(22, -14, 18, -2).quadraticCurveTo(14, -6, 10, -2).fill({
        color: 0xe8e0cf,
      }); // right horn
      g.circle(-5, -2, 2).fill({ color: 0xff3b1e }); // glowing eyes
      g.circle(5, -2, 2).fill({ color: 0xff3b1e });
      c.addChild(g);
      return;
    }

    if (headType === 'cyclops') {
      // Cyclops: big head, single central eye
      g.circle(0, 0, 15).fill({ color: skin });
      g.circle(0, -1, 6).fill({ color: 0xffffff });
      g.circle(0, -1, 3).fill({ color: 0x9a2a14 }); // single eye
      g.roundRect(-8, 8, 16, 5, 2).fill({ color: darken(skin, 0.7) }); // brow/jaw
      c.addChild(g);
      return;
    }

    g.circle(0, 0, 11).fill({ color: skin });
    // helmet dome
    g.arc(0, 0, 13, Math.PI, 0).fill({ color: trim });
    g.rect(-13, -1, 26, 4).fill({ color: trim });
    // nose guard
    g.rect(-2, -2, 4, 12).fill({ color: trim });
    c.addChild(g);

    if (crest !== undefined) {
      const plume = new Graphics();
      plume
        .moveTo(-2, -13)
        .quadraticCurveTo(-14, -28, -2, -34)
        .quadraticCurveTo(10, -26, 2, -13)
        .fill({ color: crest });
      c.addChild(plume);
    }
  }

  pose(p: PoseInput): void {
    this.scale.x = (this.opts.visualHeight / 100) * p.facing;

    const swing = Math.sin(p.phase * Math.PI * 2);
    let bl = 0,
      fl = 0,
      ba = 0,
      fa = 0,
      torsoY = -38,
      torsoRot = 0,
      headRot = 0;

    switch (p.state) {
      case 'walk':
      case 'run': {
        const amp = p.state === 'run' ? 0.9 : 0.6;
        bl = swing * amp;
        fl = -swing * amp;
        ba = -swing * amp * 0.7 + 0.15;
        fa = swing * amp * 0.7 + 0.15;
        torsoY = -38 + Math.abs(swing) * -2;
        break;
      }
      case 'jump':
        bl = -0.5;
        fl = 0.7;
        ba = -0.6;
        fa = -0.3;
        break;
      case 'fall':
        bl = 0.4;
        fl = -0.3;
        ba = -1.0;
        fa = -0.8;
        break;
      case 'light': {
        // quick spear thrust forward
        const e = easeOutBack(p.attack01);
        ba = -1.3 - e * 0.3; // arm points forward (+x)
        fa = 0.2;
        torsoRot = 0.06 * e;
        bl = 0.25;
        fl = -0.3;
        break;
      }
      case 'heavy': {
        // overhead → slam
        const a = p.attack01;
        const raise = Math.min(1, a / 0.45);
        const slam = a < 0.45 ? 0 : (a - 0.45) / 0.55;
        ba = raise * 2.4 - slam * 4.0; // up then down across the front
        fa = 0.1;
        torsoRot = -0.15 * raise + 0.2 * slam;
        bl = -0.2;
        fl = 0.3;
        break;
      }
      case 'block':
        fa = -1.45; // shield arm up & forward
        ba = 0.4;
        torsoRot = 0.05;
        break;
      case 'hurt':
        torsoRot = -0.18;
        headRot = -0.2;
        ba = -0.4;
        fa = -0.4;
        break;
      case 'dead':
        // collapse handled by entity (rotate whole rig); keep limbs slack
        ba = 0.8;
        fa = -0.8;
        bl = 0.6;
        fl = -0.6;
        break;
      case 'idle':
      default: {
        const bob = Math.sin(p.t * 2) * 0.06;
        ba = 0.12 + bob;
        fa = 0.12 - bob;
        torsoY = -38 + Math.sin(p.t * 2) * 1.2;
        break;
      }
    }

    this.backLeg.rotation = bl;
    this.frontLeg.rotation = fl;
    this.backArm.rotation = ba;
    this.frontArm.rotation = fa;
    this.torso.position.y = torsoY;
    this.torso.rotation = torsoRot;
    this.head.rotation = headRot;

    if (this.cape) {
      // cape sways opposite to motion
      const sway = swing * 0.25 + (p.state === 'idle' ? Math.sin(p.t * 2) * 0.05 : 0);
      this.cape.clear();
      this.cape
        .moveTo(-8, 0)
        .quadraticCurveTo(-18 + sway * 20, 24, -6 + sway * 16, 46)
        .quadraticCurveTo(0, 30, 8, 0)
        .fill({ color: this.opts.cape!, alpha: 0.95 });
    }
  }
}

function darken(color: number, f: number): number {
  const r = Math.floor(((color >> 16) & 0xff) * f);
  const g = Math.floor(((color >> 8) & 0xff) * f);
  const b = Math.floor((color & 0xff) * f);
  return (r << 16) | (g << 8) | b;
}

function easeOutBack(x: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}
