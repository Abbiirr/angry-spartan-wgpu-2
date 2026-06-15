// Axis-aligned bounding box helpers + push-resolution (modeled on Collider::CheckCollision2).

export interface Rect {
  x: number; // left
  y: number; // top
  w: number;
  h: number;
}

export function rectsOverlap(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export type CollisionSide = 'none' | 'top' | 'bottom' | 'left' | 'right';

export interface Resolution {
  side: CollisionSide;
  dx: number; // how much to move `a` along x to resolve
  dy: number; // how much to move `a` along y to resolve
}

/**
 * Resolve `a` out of `b` along the minimum-penetration axis.
 * Returns the side of `a` that touched `b` and the correction vector.
 */
export function resolve(a: Rect, b: Rect): Resolution {
  if (!rectsOverlap(a, b)) return { side: 'none', dx: 0, dy: 0 };

  const acx = a.x + a.w / 2;
  const acy = a.y + a.h / 2;
  const bcx = b.x + b.w / 2;
  const bcy = b.y + b.h / 2;

  // Overlap on each axis.
  const overlapX = a.w / 2 + b.w / 2 - Math.abs(acx - bcx);
  const overlapY = a.h / 2 + b.h / 2 - Math.abs(acy - bcy);

  if (overlapX < overlapY) {
    // Resolve horizontally.
    if (acx < bcx) {
      return { side: 'right', dx: -overlapX, dy: 0 }; // a's right hit b
    }
    return { side: 'left', dx: overlapX, dy: 0 };
  } else {
    // Resolve vertically.
    if (acy < bcy) {
      return { side: 'bottom', dx: 0, dy: -overlapY }; // a's bottom hit b (landed on top of b)
    }
    return { side: 'top', dx: 0, dy: overlapY };
  }
}
