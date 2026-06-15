import { Container, Graphics } from 'pixi.js';
import type { PoseInput } from './CharacterRig';

export interface WolfRigOptions {
  visualHeight: number;
  fur: number;
  belly: number;
  dark: number;
}

/**
 * A procedural side-view quadruped (wolf). Drawn in ~60-unit space (feet at y=0),
 * scaled to visualHeight. Same pose() surface as CharacterRig/SpriteCharacter.
 */
export class WolfRig extends Container {
  private legFN = new Container(); // front near
  private legFF = new Container(); // front far
  private legBN = new Container(); // back near
  private legBF = new Container(); // back far
  private bodyC = new Container();
  private head = new Container();
  private tail = new Graphics();
  private readonly opts: WolfRigOptions;

  constructor(opts: WolfRigOptions) {
    super();
    this.opts = opts;

    // far legs (behind body) darker
    this.buildLeg(this.legFF, opts.dark);
    this.legFF.position.set(20, -18);
    this.buildLeg(this.legBF, opts.dark);
    this.legBF.position.set(-20, -18);
    this.addChild(this.legFF, this.legBF);

    // tail
    this.tail.position.set(-30, -30);
    this.addChild(this.tail);

    // body
    this.buildBody(this.bodyC);
    this.addChild(this.bodyC);

    // head (front)
    this.buildHead(this.head);
    this.head.position.set(30, -34);
    this.addChild(this.head);

    // near legs (in front) normal fur
    this.buildLeg(this.legFN, opts.fur);
    this.legFN.position.set(22, -18);
    this.buildLeg(this.legBN, opts.fur);
    this.legBN.position.set(-18, -18);
    this.addChild(this.legFN, this.legBN);

    this.scale.set(opts.visualHeight / 60);
  }

  private buildLeg(c: Container, color: number): void {
    const g = new Graphics();
    g.roundRect(-3.5, 0, 7, 18, 2).fill({ color });
    g.roundRect(-3.5, 14, 7, 5, 1).fill({ color: this.opts.dark });
    c.addChild(g);
  }

  private buildBody(c: Container): void {
    const g = new Graphics();
    g.roundRect(-32, -40, 64, 22, 11).fill({ color: this.opts.fur });
    g.roundRect(-30, -30, 58, 12, 8).fill({ color: this.opts.belly });
    // shoulder hump
    g.circle(18, -36, 10).fill({ color: this.opts.fur });
    c.addChild(g);
  }

  private buildHead(c: Container): void {
    const g = new Graphics();
    g.roundRect(-6, -10, 22, 18, 6).fill({ color: this.opts.fur }); // skull
    g.moveTo(14, -2).lineTo(28, 2).lineTo(14, 8).fill({ color: this.opts.belly }); // snout
    g.moveTo(-4, -10).lineTo(-8, -20).lineTo(2, -12).fill({ color: this.opts.fur }); // ear
    g.moveTo(6, -10).lineTo(4, -20).lineTo(12, -12).fill({ color: this.opts.fur }); // ear 2
    g.circle(8, -2, 2).fill({ color: 0xffd23b }); // eye
    c.addChild(g);
  }

  pose(p: PoseInput): void {
    this.scale.x = (this.opts.visualHeight / 60) * p.facing;

    const gallop = Math.sin(p.phase * Math.PI * 2);
    const gallop2 = Math.sin(p.phase * Math.PI * 2 + Math.PI);
    let fn = 0,
      ff = 0,
      bn = 0,
      bf = 0,
      bodyY = 0,
      headRot = 0,
      bodyRot = 0;

    switch (p.state) {
      case 'walk':
      case 'run': {
        const amp = p.state === 'run' ? 1.1 : 0.7;
        fn = gallop * amp;
        ff = gallop * amp * 0.8;
        bn = gallop2 * amp;
        bf = gallop2 * amp * 0.8;
        bodyY = Math.abs(gallop) * -3;
        break;
      }
      case 'light':
      case 'heavy': {
        // lunge/bite
        const e = Math.sin(Math.min(1, p.attack01) * Math.PI);
        bodyRot = -0.18 * e;
        headRot = 0.4 * e;
        fn = -0.6 * e;
        ff = -0.6 * e;
        bn = 0.5 * e;
        bf = 0.5 * e;
        bodyY = -4 * e;
        break;
      }
      case 'jump':
      case 'fall':
        fn = -0.8;
        ff = -0.8;
        bn = 0.6;
        bf = 0.6;
        break;
      case 'dead':
        bodyRot = 0;
        break;
      default: {
        bodyY = Math.sin(p.t * 3) * 1.2;
        headRot = Math.sin(p.t * 2) * 0.05;
      }
    }

    this.legFN.rotation = fn;
    this.legFF.rotation = ff;
    this.legBN.rotation = bn;
    this.legBF.rotation = bf;
    this.bodyC.position.y = bodyY;
    this.bodyC.rotation = bodyRot;
    this.head.rotation = headRot;
    this.head.position.y = -34 + bodyY;

    // tail wag
    const wag = Math.sin(p.t * 6 + p.phase * 6) * 0.3;
    this.tail.clear();
    this.tail
      .moveTo(0, 0)
      .quadraticCurveTo(-16, -6 + wag * 14, -22, 2 + wag * 18)
      .quadraticCurveTo(-12, 2, 0, 8)
      .fill({ color: this.opts.fur });
  }
}
