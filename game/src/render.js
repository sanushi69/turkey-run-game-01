// Turkey Run — every pixel the player sees. One job: draw the farm, the
// kitchen, Bramble, Jedediah, the HUD and the screens on the canvas, in a
// coherent autumn palette with hand-drawn vector art (no image files).

import { GOAL_DISTANCE, GROUND_Y, VIEW_H, VIEW_W } from './config.js';

const AUTUMN = {
  turkeyBody: '#8b5a2b', turkeyDark: '#6b4423', turkeyBelly: '#c98a4b',
  tailRed: '#c1440e', tailOrange: '#e07b39', tailGold: '#f2b705',
  wattle: '#d62828', beak: '#f4a259', leg: '#e07b39',
  farmerShirt: '#b33939', farmerOveralls: '#3a6ea5', farmerHat: '#e9c46a',
  farmerSkin: '#f1c27d', farmerHair: '#5b3a1e',
};

// --- helpers ---------------------------------------------------------------
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'center', weight = 'bold') {
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function textShadow(ctx, str, x, y, size, color, shadow, align = 'center') {
  ctx.font = `bold ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = shadow;
  ctx.fillText(str, x + 3, y + 3);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

// --- background ------------------------------------------------------------
function drawBackground(ctx, stage, scrollX, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, stage.sky[0]);
  sky.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Sun or moon, drifting slowly with time.
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(820 - (time * 0.01) % 40, 74, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 243, 176, 0.35)';
  ctx.beginPath();
  ctx.arc(820 - (time * 0.01) % 40, 74, 48, 0, Math.PI * 2);
  ctx.fill();

  // Clouds.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 280 - scrollX * 0.15) % (VIEW_W + 200) + VIEW_W + 200) % (VIEW_W + 200) - 100;
    const cy = 56 + i * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 17, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 5, 38, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant scenery, parallax 0.35: barn in the farmyard, corn in the
  // cornfield, the farmhouse kitchen window at night in the kitchen.
  ctx.save();
  ctx.globalAlpha = 0.6;
  const off = (scrollX * 0.35) % 960;
  if (stage.name.includes('FARMYARD')) {
    for (let i = -1; i < 2; i++) {
      const bx = i * 960 - off + 120;
      ctx.fillStyle = '#a4133c';
      ctx.fillRect(bx, 300, 190, 120);
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.moveTo(bx - 12, 302);
      ctx.lineTo(bx + 95, 238);
      ctx.lineTo(bx + 202, 302);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillRect(bx + 78, 340, 34, 80);
    }
  } else if (stage.name.includes('CORNFIELD')) {
    ctx.strokeStyle = '#5c7a3a';
    ctx.lineWidth = 5;
    for (let x = -off; x < VIEW_W + 40; x += 46) {
      ctx.beginPath();
      ctx.moveTo(x, 430);
      ctx.quadraticCurveTo(x + 8, 340, x - 4, 268);
      ctx.stroke();
      ctx.fillStyle = '#e9c46a';
      ctx.beginPath();
      ctx.ellipse(x + 2, 320, 9, 26, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Kitchen: the farmhouse wall, warm from the oven, a window on the
    // night, a shelf of hanging pots, and a checkered floor.
    ctx.fillStyle = '#4a3550';
    ctx.fillRect(0, 0, VIEW_W, 300);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(120, 60, 170, 150);
    ctx.fillStyle = '#1d3557';
    ctx.fillRect(132, 72, 146, 126);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(240, 118, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b2d42';
    ctx.fillRect(480, 96, 340, 10);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#1b1b2a';
      ctx.beginPath();
      ctx.arc(540 + i * 100, 140, 30, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(534 + i * 100, 138, 12, 6);
    }
    // Checkered kitchen floor below the wall.
    for (let x = 0; x < VIEW_W; x += 48) {
      ctx.fillStyle = (x / 48) % 2 === 0 ? '#5d5a73' : '#4a4763';
      ctx.fillRect(x, 300, 48, 152);
    }
  }
  ctx.restore();

  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
  // Tufts of grass / floor tiles scrolling past.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 14; i++) {
    const gx = ((i * 137 - scrollX) % (VIEW_W + 80) + VIEW_W + 80) % (VIEW_W + 80) - 40;
    if (stage.name.includes('KITCHEN')) {
      ctx.fillRect(gx, GROUND_Y + 34, 44, 4);
    } else {
      ctx.beginPath();
      ctx.moveTo(gx, GROUND_Y + 8);
      ctx.lineTo(gx + 5, GROUND_Y - 8);
      ctx.lineTo(gx + 10, GROUND_Y + 8);
      ctx.closePath();
      ctx.fill();
    }
  }
}

// --- the turkey ------------------------------------------------------------
function drawTurkey(ctx, turkey, time) {
  if (turkey.hiding > 0) {
    // Only tail feathers poke out of the haystack.
    ctx.save();
    ctx.translate(turkey.x + 22, GROUND_Y - 26);
    for (let i = -1; i <= 1; i++) {
      ctx.fillStyle = [AUTUMN.tailRed, AUTUMN.tailOrange, AUTUMN.tailGold][i + 1];
      ctx.beginPath();
      ctx.ellipse(i * 12, -14, 7, 20, i * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  const blink = turkey.invulnerable > 0 && Math.floor(time / 6) % 2 === 0;
  if (blink) return; // grace-period flicker
  const x = turkey.x;
  const y = turkey.y;
  const legSwing = turkey.onGround ? Math.sin(turkey.anim * 0.45) * 7 : 0;
  const sliding = turkey.sliding > 0;
  const stumbling = turkey.stumble > 0;
  ctx.save();
  ctx.translate(x + 23, y + 26);
  if (stumbling) ctx.rotate(0.35);
  if (sliding) ctx.scale(1.15, 0.62);

  // Fanned tail feathers.
  const tailColors = [AUTUMN.tailRed, AUTUMN.tailOrange, AUTUMN.tailGold, AUTUMN.tailOrange, AUTUMN.tailRed];
  tailColors.forEach((c, i) => {
    const a = -0.9 + i * 0.45;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(-20, -16, 9, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  // Body.
  ctx.fillStyle = AUTUMN.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, 2, 24, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = AUTUMN.turkeyBelly;
  ctx.beginPath();
  ctx.ellipse(6, 8, 14, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = AUTUMN.turkeyDark;
  ctx.beginPath();
  ctx.ellipse(-2, 0, 13, 9, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Legs.
  ctx.strokeStyle = AUTUMN.leg;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-6, 20);
  ctx.lineTo(-6 + legSwing, 26);
  ctx.moveTo(8, 20);
  ctx.lineTo(8 - legSwing, 26);
  ctx.stroke();
  // Neck and head.
  ctx.fillStyle = AUTUMN.turkeyBody;
  ctx.fillRect(12, -22, 9, 22);
  ctx.beginPath();
  ctx.arc(19, -26, 11, 0, Math.PI * 2);
  ctx.fill();
  // Wattle and beak.
  ctx.fillStyle = AUTUMN.wattle;
  ctx.beginPath();
  ctx.ellipse(20, -16, 4, 7, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = AUTUMN.beak;
  ctx.beginPath();
  ctx.moveTo(28, -28);
  ctx.lineTo(38, -24);
  ctx.lineTo(28, -20);
  ctx.closePath();
  ctx.fill();
  // Eye — wide with panic when the farmer is close.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(22, -29, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(23, -29, 2, 0, Math.PI * 2);
  ctx.fill();
  if (stumbling) {
    ctx.fillStyle = '#ffd60a';
    text(ctx, '✦', -8, -38, 18, '#ffd60a');
  }
  ctx.restore();
}

// --- the farmer ------------------------------------------------------------
function drawFarmer(ctx, farmer, time) {
  const x = farmer.x;
  if (x < -90) return; // still off-screen, closing in
  const y = GROUND_Y - 78;
  const swing = Math.sin(farmer.anim * 0.5) * 9;
  const searching = farmer.mode === 'search';
  ctx.save();
  ctx.translate(x + 30, y + 39);
  // Legs: blue overalls, running.
  ctx.strokeStyle = farmer.mode === 'search' ? '#2b4a6f' : AUTUMN.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-8, 26);
  ctx.lineTo(-8 + swing, 38);
  ctx.moveTo(8, 26);
  ctx.lineTo(8 - swing, 38);
  ctx.stroke();
  // Body: red shirt and overalls.
  ctx.fillStyle = AUTUMN.farmerShirt;
  rr(ctx, -17, -8, 34, 38, 8);
  ctx.fill();
  ctx.fillStyle = AUTUMN.farmerOveralls;
  ctx.fillRect(-14, 12, 28, 18);
  // Arms: one pumps, one holds the pitchfork.
  ctx.strokeStyle = AUTUMN.farmerShirt;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(-24, 12 - swing * 0.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, 0);
  ctx.lineTo(26, -6);
  ctx.stroke();
  // Pitchfork.
  ctx.strokeStyle = '#8d99ae';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(26, -6);
  ctx.lineTo(40, -44);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(34, -44);
  ctx.lineTo(34, -56);
  ctx.moveTo(40, -44);
  ctx.lineTo(40, -58);
  ctx.moveTo(46, -44);
  ctx.lineTo(46, -56);
  ctx.stroke();
  // Head, straw hat, moustache.
  ctx.fillStyle = AUTUMN.farmerSkin;
  ctx.beginPath();
  ctx.arc(0, -22, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = AUTUMN.farmerHat;
  ctx.beginPath();
  ctx.ellipse(0, -30, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-11, -42, 22, 13);
  ctx.fillStyle = AUTUMN.farmerHair;
  ctx.fillRect(-13, -16, 26, 5);
  // Angry eyes.
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(-5, -23, 2, 0, Math.PI * 2);
  ctx.arc(6, -23, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (farmer.shout > 0) {
    const bx = x + 62;
    const by = y - 28;
    ctx.fillStyle = '#fff';
    rr(ctx, bx, by, 92, 34, 10);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bx + 8, by + 32);
    ctx.lineTo(bx + 2, by + 46);
    ctx.lineTo(bx + 22, by + 32);
    ctx.closePath();
    ctx.fill();
    text(ctx, searching ? 'WHERE IS IT?!' : 'HEY! COME BACK!', bx + 46, by + 18, 13, '#b33939');
  }
}

// --- obstacles, haystacks, pickups -----------------------------------------
function drawObstacle(ctx, o) {
  const { x, y, w, h } = o;
  if (o.type === 'fence') {
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(x, y, 6, h);
    ctx.fillRect(x + w - 6, y, 6, h);
    ctx.fillStyle = '#9c6b30';
    ctx.fillRect(x - 4, y + 8, w + 8, 8);
    ctx.fillRect(x - 4, y + 26, w + 8, 8);
  } else if (o.type === 'bale') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a97b1f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 3, h / 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (o.type === 'puddle') {
    ctx.fillStyle = '#4a7fa5';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2 - 12, y + h / 2 - 2, 18, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (o.type === 'pumpkin') {
    ctx.fillStyle = '#e07b39';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b85c14';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 4);
    ctx.quadraticCurveTo(x + w / 2 - 6, y + h / 2, x + w / 2, y + h - 4);
    ctx.stroke();
    ctx.fillStyle = '#3a6b1f';
    ctx.fillRect(x + w / 2 - 3, y - 8, 6, 10);
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(x + 13, y + 16, 3, 0, Math.PI * 2);
    ctx.arc(x + 27, y + 16, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (o.type === 'oven') {
    // The dreaded oven: black iron, fire glow, open door.
    const glow = 0.5 + 0.3 * Math.sin(o.phase * 2);
    ctx.fillStyle = `rgba(255, 120, 20, ${glow * 0.5})`;
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h - 6, w / 2 + 14, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#222';
    rr(ctx, x, y, w, h, 6);
    ctx.fill();
    ctx.fillStyle = '#ff6b35';
    ctx.fillRect(x + 10, y + 12, w - 20, 30);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(x + 20, y + 40);
    ctx.quadraticCurveTo(x + w / 2, y + 6, x + w - 20, y + 40);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#444';
    ctx.fillRect(x + 8, y + 48, w - 16, 22);
    ctx.fillStyle = '#fff';
    text(ctx, 'HOT!', x + w / 2, y - 10, 13, '#ff6b35');
  } else if (o.type === 'knife') {
    // A carving knife on a rail, chopping on a rhythm: blade up is safe,
    // blade down reaches the ground. The rail hangs from the top of the
    // frame and the block it chops on sits on the ground.
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, 0);
    ctx.lineTo(x + w / 2, y + 10);
    ctx.stroke();
    const down = Math.sin(o.phase) > 0.1;
    const angle = down ? 0.5 : -0.45;
    ctx.save();
    ctx.translate(x + w / 2, y + 10);
    ctx.rotate(angle);
    ctx.fillStyle = '#5b3a1e';
    ctx.fillRect(-5, -8, 10, 26);
    ctx.fillStyle = '#dfe3ee';
    ctx.beginPath();
    ctx.moveTo(-8, 16);
    ctx.lineTo(8, 16);
    ctx.lineTo(2, 84);
    ctx.lineTo(-2, 84);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(x - 6, GROUND_Y - 8, w + 12, 8);
    if (down) text(ctx, 'CHOP!', x + w / 2, GROUND_Y - 26, 12, '#d62828');
  }
}

function drawHaystack(ctx, h) {
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath();
  ctx.moveTo(h.x, GROUND_Y);
  ctx.quadraticCurveTo(h.x + h.w / 2, GROUND_Y - 62, h.x + h.w, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b8933a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(h.x + 12 + i * 16, GROUND_Y - 8);
    ctx.quadraticCurveTo(h.x + 16 + i * 16, GROUND_Y - 34, h.x + 20 + i * 16, GROUND_Y - 48);
    ctx.stroke();
  }
  textShadow(ctx, 'HIDE! ↓', h.x + h.w / 2, GROUND_Y - 74, 12, '#fff', '#1c1008');
}

function drawPickup(ctx, p) {
  const bobY = p.y + Math.sin(p.bob) * 4;
  if (p.kind === 'corn') {
    ctx.fillStyle = '#f2b705';
    ctx.beginPath();
    ctx.ellipse(p.x + 8, bobY + 8, 8, 15, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a6b1f';
    ctx.beginPath();
    ctx.ellipse(p.x + 2, bobY + 20, 5, 9, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === 'pie') {
    // A slice of pumpkin pie: golden crust, orange filling, a cherry on top.
    ctx.fillStyle = '#b08954';
    ctx.beginPath();
    ctx.moveTo(p.x, bobY + 20);
    ctx.lineTo(p.x + 26, bobY + 20);
    ctx.lineTo(p.x + 13, bobY - 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e07b39';
    ctx.beginPath();
    ctx.moveTo(p.x + 3, bobY + 17);
    ctx.lineTo(p.x + 23, bobY + 17);
    ctx.lineTo(p.x + 13, bobY - 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d62828';
    ctx.beginPath();
    ctx.arc(p.x + 13, bobY - 2, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Golden feather: fast + worth 50.
    ctx.fillStyle = '#ffd60a';
    ctx.beginPath();
    ctx.ellipse(p.x + 8, bobY + 8, 6, 16, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b8933a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x + 2, bobY + 22);
    ctx.lineTo(p.x + 14, bobY - 6);
    ctx.stroke();
  }
}

// --- HUD -------------------------------------------------------------------
function drawHUD(ctx, view) {
  const { score, lives, distance, stage, farmer, muted } = view;
  // Top bar.
  ctx.fillStyle = 'rgba(28, 16, 8, 0.55)';
  rr(ctx, 12, 10, 936, 56, 12);
  ctx.fill();
  text(ctx, `SCORE ${String(score).padStart(5, '0')}`, 28, 40, 22, '#ffd166', 'left');
  // Distance progress: turkey icon running toward the forest.
  const px = 300, pw = 360;
  ctx.fillStyle = '#3a2a18';
  rr(ctx, px, 26, pw, 14, 7);
  ctx.fill();
  const prog = Math.min(1, distance / GOAL_DISTANCE);
  ctx.fillStyle = '#7fb069';
  rr(ctx, px, 26, pw * prog, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#2d6a4f';
  ctx.beginPath();
  ctx.moveTo(px + pw + 12, 18);
  ctx.lineTo(px + pw + 22, 34);
  ctx.lineTo(px + pw + 2, 34);
  ctx.closePath();
  ctx.fill();
  text(ctx, `${Math.floor(distance)}m / ${GOAL_DISTANCE}m to the forest`, px + pw / 2, 52, 12, '#fff');
  // Lives as hearts.
  for (let i = 0; i < 3; i++) {
    const hx = 872 + i * 30;
    ctx.fillStyle = i < lives ? '#e63946' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(hx, 34, 8, 0, Math.PI * 2);
    ctx.arc(hx + 12, 34, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx - 6, 38);
    ctx.lineTo(hx + 18, 38);
    ctx.lineTo(hx + 6, 52);
    ctx.closePath();
    ctx.fill();
  }
  text(ctx, stage.name, VIEW_W / 2, 84, 15, '#fff');
  if (muted) text(ctx, '🔇 muted (M)', VIEW_W - 16, 84, 12, '#ddd', 'right');
  // Farmer proximity warning.
  if (farmer.isCornering && view.state === 'play') {
    const flash = Math.floor(view.time / 12) % 2 === 0;
    if (flash) {
      ctx.strokeStyle = '#e63946';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, VIEW_W - 6, VIEW_H - 6);
      textShadow(ctx, "HE'S RIGHT BEHIND YOU!", VIEW_W / 2, 116, 22, '#e63946', '#1c1008');
    }
  }
  // Toast message (stage changes, bonuses).
  if (view.toast && view.toastTimer > 0) {
    textShadow(ctx, view.toast, VIEW_W / 2, 150, 26, '#ffd166', '#1c1008');
  }
  // Hide prompt.
  if (view.hidePrompt && view.state === 'play') {
    textShadow(ctx, 'Press ↓ to HIDE in the haystack!', VIEW_W / 2, VIEW_H - 92, 18, '#fff', '#1c1008');
  }
}

// --- screens ---------------------------------------------------------------
function drawTitle(ctx, view) {
  const { time, best } = view;
  // Warm farm scene behind the title, lightly dimmed so the text reads.
  drawBackground(ctx, view.world.stage, 120 + time * 0.2, time);
  ctx.fillStyle = 'rgba(28, 16, 8, 0.28)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  textShadow(ctx, 'TURKEY RUN', VIEW_W / 2, 108, 72, '#ffd166', '#7f1d1d');
  text(ctx, '— The Great Thanksgiving Escape —', VIEW_W / 2, 158, 22, '#fff');
  text(ctx, 'Bramble the turkey is on the menu. The farmer is coming.', VIEW_W / 2, 196, 17, '#ffe8c2');
  text(ctx, 'Outrun Jedediah, dodge the oven and the carving knife,', VIEW_W / 2, 220, 17, '#ffe8c2');
  text(ctx, 'and reach the forest 1200m away — or become dinner.', VIEW_W / 2, 244, 17, '#ffe8c2');
  // Bramble, mid-stride on the right where the button cannot hide him,
  // and Jedediah looming at the left edge in front of his barn.
  drawTurkey(ctx, { ...view.turkey, x: 700, y: GROUND_Y - 52, hiding: 0, sliding: 0, stumble: 0, invulnerable: 0, anim: time }, time);
  drawFarmer(ctx, { ...view.farmer, x: 95, mode: 'chase', shout: 0, anim: time }, time);
  // Controls.
  text(ctx, '← →  slow down / speed up      SPACE / ↑  jump      ↓  slide & hide in hay', VIEW_W / 2, 330, 16, '#fff');
  text(ctx, 'Grab corn +10 · pie +25 · golden feather +50 · Hide to shake the farmer off', VIEW_W / 2, 356, 15, '#ffd166');
  // START button (pulse).
  const pulse = 1 + 0.04 * Math.sin(time * 0.12);
  ctx.save();
  ctx.translate(VIEW_W / 2, 420);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#c1440e';
  rr(ctx, -130, -28, 260, 56, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  rr(ctx, -130, -28, 260, 56, 14);
  ctx.stroke();
  text(ctx, '▶  START THE ESCAPE', 0, 2, 22, '#fff');
  ctx.restore();
  text(ctx, 'or press ENTER', VIEW_W / 2, 468, 13, '#ddd');
  if (best > 0) text(ctx, `Best score so far: ${best}`, VIEW_W / 2, 496, 14, '#ffd166');
  text(ctx, 'An original game · keyboard + mouse · plays offline', VIEW_W / 2, 522, 12, '#bbb');
}

function drawEnd(ctx, view) {
  const { endInfo } = view;
  const escaped = endInfo.escaped;
  ctx.fillStyle = escaped ? 'rgba(45, 106, 79, 0.88)' : 'rgba(120, 20, 20, 0.88)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (escaped) {
    textShadow(ctx, 'ESCAPED!', VIEW_W / 2, 110, 68, '#ffd166', '#1c1008');
    text(ctx, 'Bramble made it to the forest. No Thanksgiving dinner today!', VIEW_W / 2, 168, 20, '#fff');
    text(ctx, 'The farmer is still searching the cornfield…', VIEW_W / 2, 196, 16, '#d8f3dc');
  } else {
    textShadow(ctx, 'CAUGHT!', VIEW_W / 2, 110, 68, '#ff6b6b', '#1c1008');
    text(ctx, 'Jedediah finally got his dinner. The oven was already warm…', VIEW_W / 2, 168, 20, '#fff');
    text(ctx, 'The farm remembers Bramble. Run again, faster this time.', VIEW_W / 2, 196, 16, '#ffd6d6');
  }
  // Stats panel.
  ctx.fillStyle = 'rgba(28, 16, 8, 0.6)';
  rr(ctx, VIEW_W / 2 - 220, 226, 440, 132, 14);
  ctx.fill();
  text(ctx, `FINAL SCORE   ${endInfo.score}`, VIEW_W / 2, 258, 22, '#ffd166');
  text(ctx, `Distance   ${Math.floor(endInfo.distance)}m / ${GOAL_DISTANCE}m`, VIEW_W / 2, 292, 17, '#fff');
  text(ctx, `Corn ${endInfo.corn} · Pie ${endInfo.pie} · Feathers ${endInfo.feathers} · Time ${endInfo.time}s`, VIEW_W / 2, 322, 15, '#ddd');
  const pulse = 1 + 0.04 * Math.sin(view.time * 0.12);
  ctx.save();
  ctx.translate(VIEW_W / 2, 420);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#c1440e';
  rr(ctx, -130, -28, 260, 56, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  rr(ctx, -130, -28, 260, 56, 14);
  ctx.stroke();
  text(ctx, escaped ? '↻  RUN AGAIN' : '↻  TRY AGAIN', 0, 2, 22, '#fff');
  ctx.restore();
  text(ctx, 'or press ENTER', VIEW_W / 2, 468, 13, '#ddd');
}

function drawPaused(ctx, view) {
  ctx.fillStyle = 'rgba(28, 16, 8, 0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  textShadow(ctx, 'PAUSED', VIEW_W / 2, 220, 54, '#ffd166', '#1c1008');
  text(ctx, 'Press P or click to keep running', VIEW_W / 2, 280, 18, '#fff');
}

// --- main entry ------------------------------------------------------------
export function drawFrame(ctx, view) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (view.state === 'title') {
    drawTitle(ctx, view);
    return;
  }
  if (view.state === 'end') {
    // Keep the last play scene faintly visible behind the end panel.
    drawBackground(ctx, view.world.stage, view.world.scrollX, view.time);
    drawEnd(ctx, view);
    return;
  }
  // Play (and paused): full scene.
  drawBackground(ctx, view.world.stage, view.world.scrollX, view.time);
  for (const h of view.world.haystacks) drawHaystack(ctx, h);
  for (const p of view.world.pickups) drawPickup(ctx, p);
  for (const o of view.world.obstacles) drawObstacle(ctx, o);
  drawFarmer(ctx, view.farmer, view.time);
  drawTurkey(ctx, view.turkey, view.time);
  drawHUD(ctx, view);
  if (view.state === 'paused') drawPaused(ctx, view);
}
