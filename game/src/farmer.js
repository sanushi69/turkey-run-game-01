// Turkey Run — the farmer, Jedediah Pluck. One job: the chase. He runs
// behind Bramble and closes in on every mistake; when Bramble hides in a
// haystack he stops, searches, and loses ground. Catch Bramble and a life
// is gone.

import { FARMER } from './config.js';

export function createFarmer() {
  return {
    gap: FARMER.startGap, // pixels behind the turkey; 0 = caught
    mode: 'chase', // 'chase' | 'search' | 'corner'
    searchTimer: 0,
    anim: 0,
    shout: 0, // frames of "HEY!" bubble left

    reset() {
      this.gap = FARMER.startGap;
      this.mode = 'chase';
      this.searchTimer = 0;
      this.shout = 0;
    },

    get x() {
      return 180 - this.gap;
    },

    get isCornering() {
      return this.gap < FARMER.cornerGap;
    },

    // turkey: the player state; running: is Bramble at full speed this frame.
    update(turkey, running, inMud) {
      this.anim += 1;
      if (this.shout > 0) this.shout -= 1;

      if (this.mode === 'search') {
        this.searchTimer -= 1;
        this.gap = Math.min(FARMER.maxGap, this.gap + FARMER.searchRegain / 100);
        if (this.searchTimer <= 0) this.mode = 'chase';
        return;
      }
      if (turkey.hiding > 0) {
        this.mode = 'search';
        this.searchTimer = 120;
        this.shout = 90;
        return;
      }
      if (inMud) this.gap -= FARMER.mudCostPerFrame;
      if (running) this.gap += FARMER.regainPerFrame;
      else this.gap -= 0.35;
      this.gap = Math.max(0, Math.min(FARMER.maxGap, this.gap));
      this.mode = this.isCornering ? 'corner' : 'chase';
    },

    stumbleCost() {
      this.gap = Math.max(0, this.gap - FARMER.stumbleCost);
      this.shout = 70;
    },

    get caught() {
      return this.gap <= FARMER.catchGap;
    },
  };
}
