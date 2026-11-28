// Turkey Run — the player: a turkey called Bramble. One job: Bramble's
// physics and body state (run, jump, slide, hide, stumble, recover).

import { GRAVITY, GROUND_Y, JUMP_VELOCITY, SLIDE_TIME, TURKEY_X } from './config.js';

export function createTurkey() {
  return {
    x: TURKEY_X,
    y: GROUND_Y - 52,
    w: 46,
    h: 52,
    vy: 0,
    onGround: true,
    sliding: 0, // frames of slide left
    hiding: 0, // frames hidden inside a haystack
    stumble: 0, // frames of stumble (controls locked, farmer closes in)
    invulnerable: 0, // frames of grace after being caught
    anim: 0, // run-cycle clock
    speedBoost: 0, // frames of golden-feather speed

    reset() {
      this.y = GROUND_Y - 52;
      this.vy = 0;
      this.onGround = true;
      this.sliding = 0;
      this.hiding = 0;
      this.stumble = 0;
      this.invulnerable = 0;
      this.speedBoost = 0;
    },

    get height() {
      return this.sliding > 0 ? 30 : 52;
    },

    get top() {
      return this.y + (52 - this.height);
    },

    update(input, canMove) {
      this.anim += 1;
      if (this.stumble > 0) this.stumble -= 1;
      if (this.invulnerable > 0) this.invulnerable -= 1;
      if (this.speedBoost > 0) this.speedBoost -= 1;
      if (this.hiding > 0) {
        this.hiding -= 1;
        return; // hidden turkeys do not move at all
      }
      if (!canMove || this.stumble > 0) return;

      if (input.wasPressed('jump') && this.onGround && this.sliding <= 0) {
        this.vy = JUMP_VELOCITY;
        this.onGround = false;
      }
      if (input.held('down') && this.onGround && this.sliding <= 0) {
        this.sliding = SLIDE_TIME;
      }
      if (this.sliding > 0) this.sliding -= 1;

      this.vy += GRAVITY;
      this.y += this.vy;
      if (this.y >= GROUND_Y - 52) {
        this.y = GROUND_Y - 52;
        this.vy = 0;
        this.onGround = true;
      } else {
        this.onGround = false;
      }
    },

    // Called when an obstacle or the oven wins a round against Bramble.
    // A hit while already stumbling is ignored: without this, one fence
    // registers a trip on every frame the turkey still overlaps it, and a
    // single fence costs a whole life instead of one stumble.
    trip() {
      if (this.invulnerable > 0 || this.stumble > 0) return false;
      this.stumble = 42;
      this.vy = -6;
      this.onGround = false;
      return true;
    },

    hide(frames) {
      this.hiding = frames;
      this.sliding = 0;
    },
  };
}
