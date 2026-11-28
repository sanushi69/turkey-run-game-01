// Turkey Run — the escape route itself. One job: generate the scrolling
// world (hazards, haystacks, pickups) for the current stage and test
// collisions between Bramble and everything in it.

import { GROUND_Y, STAGES, VIEW_W } from './config.js';
import { makeRng } from './random.js';

const OBSTACLE_DEFS = {
  fence: { w: 26, h: 44, ground: true, harm: 'trip' },
  bale: { w: 54, h: 46, ground: true, harm: 'trip' },
  puddle: { w: 84, h: 12, ground: true, harm: 'mud' },
  pumpkin: { w: 40, h: 40, ground: true, harm: 'trip', rolls: true },
  oven: { w: 96, h: 78, ground: true, harm: 'burn' },
  // The knife hangs from a rail and chops down to the ground: its blade
  // (y + 52 .. y + 96) must reach Bramble, so the rig is 130 tall.
  knife: { w: 30, h: 130, ground: false, harm: 'cut', timed: true },
};

export function createWorld(seed) {
  const rng = makeRng(seed);
  return {
    rng,
    scrollX: 0,
    obstacles: [], // {type, x, y, w, h, phase, passed}
    pickups: [], // {kind, x, y, taken, bob}
    haystacks: [], // {x, w} hide spots on the ground
    nextSpawnX: VIEW_W + 120,
    distance: 0, // metres travelled
    stageIndex: 0,

    get stage() {
      return STAGES[this.stageIndex];
    },

    reset(seed) {
      this.rng = makeRng(seed);
      this.scrollX = 0;
      this.obstacles = [];
      this.pickups = [];
      this.haystacks = [];
      this.nextSpawnX = VIEW_W + 120;
      this.distance = 0;
      this.stageIndex = 0;
    },

    // Advance the world by one frame at the given scroll speed (px/frame).
    update(speedPx) {
      this.scrollX += speedPx;
      this.distance += speedPx / 38; // ~38 px on screen is a metre of road
      const stageStart = this.stageIndex * 400;
      if (this.distance - stageStart >= this.stage.length && this.stageIndex < STAGES.length - 1) {
        this.stageIndex += 1;
      }
      for (const o of this.obstacles) {
        o.x -= speedPx;
        if (o.rolls) o.x -= 1.1; // pumpkins roll back toward Bramble
        if (o.timed) o.phase += 0.06; // carving knives chop on a rhythm
      }
      for (const p of this.pickups) {
        p.x -= speedPx;
        p.bob += 0.12;
      }
      for (const h of this.haystacks) h.x -= speedPx;
      this.obstacles = this.obstacles.filter((o) => o.x + o.w > -80);
      this.pickups = this.pickups.filter((p) => !p.taken && p.x > -60);
      this.haystacks = this.haystacks.filter((h) => h.x + h.w > -80);

      if (this.nextSpawnX - this.scrollX < VIEW_W + 200) {
        // Spawn just off the right edge in SCREEN coordinates: nextSpawnX is
        // only the world-distance marker for when the next hazard is due.
        this.spawn(VIEW_W + this.rng.range(40, 140));
        const [lo, hi] = this.stage.spawnEvery;
        this.nextSpawnX += lo + this.rng.range(0, hi - lo);
      }
    },

    spawn(screenX) {
      const stage = this.stage;
      const type = this.rng.pick(stage.obstacles);
      const def = OBSTACLE_DEFS[type];
      const y = GROUND_Y - def.h;
      this.obstacles.push({
        type, x: screenX, y, w: def.w, h: def.h,
        phase: this.rng.range(0, Math.PI * 2), passed: false,
        rolls: !!def.rolls, timed: !!def.timed,
      });
      // A haystack to hide in appears now and then, always ahead of a knife.
      if (this.rng.chance(0.22)) {
        this.haystacks.push({ x: screenX + 170, w: 74 });
      }
      // Pickups arc over or beside the hazard.
      const kind = this.rng.pick(stage.pickups);
      const py = type === 'oven' || type === 'knife' ? GROUND_Y - 150 : GROUND_Y - 96;
      this.pickups.push({ kind, x: screenX + 10, y: py, taken: false, bob: 0 });
      if (this.rng.chance(0.5)) {
        this.pickups.push({ kind: 'corn', x: screenX + 64, y: GROUND_Y - 70, taken: false, bob: 0 });
      }
    },

    // The haystack Bramble is standing beside, if any (for the hide prompt).
    haystackNear(turkeyX) {
      return this.haystacks.find((h) => turkeyX + 40 >= h.x && turkeyX <= h.x + h.w) ?? null;
    },

    // Collision test. Returns 'trip' | 'burn' | 'cut' | 'mud' | null.
    // Knives only hurt while the blade is down (phase in the chop window).
    collide(turkey) {
      if (turkey.invulnerable > 0 || turkey.hiding > 0) return null;
      const t = { x: turkey.x + 6, y: turkey.top + 4, w: turkey.w - 12, h: turkey.height - 6 };
      let inMud = false;
      for (const o of this.obstacles) {
        if (o.type === 'knife') {
          const bladeDown = Math.sin(o.phase) > 0.1;
          if (!bladeDown) continue;
          const blade = { x: o.x + 4, y: o.y + 52, w: o.w - 8, h: 44 };
          if (rectsOverlap(t, blade)) return 'cut';
          continue;
        }
        const r = { x: o.x + 3, y: o.y + 3, w: o.w - 6, h: o.h - 6 };
        if (!rectsOverlap(t, r)) continue;
        if (o.type === 'puddle') {
          inMud = true;
          continue;
        }
        return OBSTACLE_DEFS[o.type].harm;
      }
      return inMud ? 'mud' : null;
    },

    // Pickups Bramble runs through. Returns the kinds collected this frame.
    collect(turkey) {
      const got = [];
      const t = { x: turkey.x, y: turkey.top, w: turkey.w, h: turkey.height };
      for (const p of this.pickups) {
        if (p.taken) continue;
        const bobY = p.y + Math.sin(p.bob) * 4;
        if (rectsOverlap(t, { x: p.x - 6, y: bobY - 6, w: 34, h: 34 })) {
          p.taken = true;
          got.push(p.kind);
        }
      }
      return got;
    },
  };
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
