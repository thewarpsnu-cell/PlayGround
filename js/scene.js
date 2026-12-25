// Scene: rendering, lighting, particles, camera and collision for Hollow Harvest.
import {
  P, makeCanvas, makeGlowCanvas, drawPlayer, drawCrop, CROP_DEFS, clamp, oval, rng, rr
} from './sprites.js';
import {
  WORLD_W, WORLD_H, FIELD, TILE, POND, buildTerrain, buildProps
} from './world-art.js';

function buildBackdrop() {
  const c = makeCanvas(64, 64), g = c.getContext('2d'), r = rng(404);
  rr(g, 0, 0, 64, 64, '#14262a');
  for (let i = 0; i < 26; i++) rr(g, Math.floor(r() * 62), Math.floor(r() * 62), 2 + Math.floor(r() * 3), 1, r() > 0.5 ? '#193034' : '#102024');
  for (let i = 0; i < 10; i++) {
    const x = Math.floor(r() * 62), y = Math.floor(r() * 62);
    rr(g, x, y, 1, 2, '#20403d'); rr(g, x + 1, y - 1, 1, 2, '#2a4c44');
  }
  for (let i = 0; i < 4; i++) rr(g, Math.floor(r() * 60), Math.floor(r() * 60), 2, 1, r() > 0.5 ? '#3b2e3d' : '#2a3e3a');
  return c;
}

function makeFenceSolids() {
  return [
    { x: 126, y: 112, w: 76, h: 12 }, { x: 230, y: 112, w: 76, h: 12 },
    { x: 126, y: 208, w: 76, h: 12 }, { x: 230, y: 208, w: 76, h: 12 },
    { x: 127, y: 112, w: 7, h: 110 }, { x: 298, y: 112, w: 7, h: 110 }
  ];
}

export function createScene(canvas) {
  const ctx = canvas.getContext('2d');
  const terrain = buildTerrain();
  const propData = buildProps();
  const backdrop = buildBackdrop();
  let backdropPattern = null;
  const fenceSolids = makeFenceSolids();
  const solids = [
    { x: 32, y: 44, w: 80, h: 52 }, // cottage
    { x: 337, y: 42, w: 96, h: 54 }, // oddities stall
    ...fenceSolids, ...propData.solids
  ];
  const view = { w: 480, h: 300, scale: 3 };
  const cam = { x: -16, y: -14 };
  let camInit = false;

  const glowWarm = makeGlowCanvas('255,172,72', 64);
  const glowGreen = makeGlowCanvas('132,238,96', 64);
  const glowCyan = makeGlowCanvas('122,228,222', 64);
  const glowLilac = makeGlowCanvas('170,130,255', 64);
  const glowSmall = makeGlowCanvas('202,255,130', 32);
  const glowColorFor = (color) => {
    if (color.startsWith('120,232') || color.startsWith('132,238') || color.startsWith('166,232')) return glowGreen;
    if (color.startsWith('110,220') || color.startsWith('120,224') || color.startsWith('122,228')) return glowCyan;
    if (color.startsWith('170')) return glowLilac;
    return glowWarm;
  };
  for (const l of propData.lights) l.glow = glowColorFor(l.color);
  const staticLights = [
    ...propData.lights,
    { x: POND.x, y: POND.y, color: '110,220,205', r: 46, a: 0.14, flicker: 0.14, speed: 0.7, glow: glowCyan },
    { x: 66, y: 122, color: '122,228,222', r: 30, a: 0.16, glow: glowCyan }
  ];

  // ---------- particles & ambience ----------
  const parts = [], floaters = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  function emit(p) { if (parts.length > 360) parts.shift(); parts.push(p); }

  const fireflies = [];
  {
    const r = rng(9001);
    for (let i = 0; i < 34; i++) {
      const zone = i % 4;
      let x, y;
      if (zone === 0) { x = rndRange(r, 28, 122); y = rndRange(r, 118, 244); }
      else if (zone === 1) { x = rndRange(r, 120, 318); y = rndRange(r, 96, 212); }
      else if (zone === 2) { x = rndRange(r, 330, 444); y = rndRange(r, 96, 258); }
      else { x = rndRange(r, 60, 420); y = rndRange(r, 70, 260); }
      fireflies.push({ x, y, phase: r() * 6.28, speed: 0.5 + r() * 1.1, amp: 4 + r() * 12, warm: r() > 0.62 });
    }
  }
  function rndRange(r, a, b) { return a + r() * (b - a); }

  const bats = [];
  {
    const r = rng(733);
    for (let i = 0; i < 5; i++) bats.push({ x: r() * WORLD_W, y: 7 + r() * 16, speed: 9 + r() * 10, dir: i % 2 ? 1 : -1, phase: r() * 6, scale: r() > 0.5 ? 1 : 0.8 });
  }

  function spawnBurst(x, y, kind) {
    if (kind === 'dirt') {
      for (let i = 0; i < 9; i++) emit({ x, y, vx: rnd(-26, 26), vy: rnd(-42, -14), g: 120, life: rnd(.35, .6), max: .6, size: rnd(1, 2.4) | 0 || 1, color: ['#6b4a3a', '#8a6048', '#3b2530', '#51332f'][i % 4], alpha: 1 });
    } else if (kind === 'water') {
      for (let i = 0; i < 10; i++) emit({ x, y, vx: rnd(-22, 22), vy: rnd(-38, -8), g: 95, life: rnd(.35, .65), max: .65, size: 1 + (i % 2), color: ['#7ce4d4', '#bff3ef', '#42b6c4', '#e8fdff'][i % 4], alpha: .95 });
    } else if (kind === 'plant') {
      for (let i = 0; i < 7; i++) emit({ x, y, vx: rnd(-16, 16), vy: rnd(-30, -8), g: 70, life: rnd(.35, .6), max: .6, size: 1 + (i % 2), color: ['#a8e85a', '#6a9a4f', '#ffd15c', '#d8f7a0'][i % 4], alpha: 1 });
    } else if (kind === 'harvest') {
      for (let i = 0; i < 16; i++) {
        const glow = i % 2 === 0;
        emit({ x, y, vx: rnd(-40, 40), vy: rnd(-56, -14), g: glow ? 20 : 95, life: rnd(.5, .95), max: .95, size: glow ? 1 : 2, color: ['#ffd15c', '#fff3b0', '#ff8f24', '#ffb347'][i % 4], alpha: 1, glow, drag: glow ? 1.8 : 0 });
      }
    } else if (kind === 'magic') {
      for (let i = 0; i < 12; i++) emit({ x, y, vx: rnd(-26, 26), vy: rnd(-36, -6), g: -8, life: rnd(.5, 1.0), max: 1.0, size: 1 + (i % 2), color: ['#7ce4d4', '#d9f4f0', '#b58ad9', '#ffffff'][i % 4], alpha: 1, glow: true, drag: 1.4 });
    } else if (kind === 'poof') {
      for (let i = 0; i < 6; i++) emit({ x: x + rnd(-5, 5), y: y + rnd(-4, 4), vx: rnd(-8, 8), vy: rnd(-12, -3), g: -2, life: rnd(.4, .7), max: .7, size: 2 + (i % 2), color: '#b58ad9', alpha: .5, grow: 3 });
    }
  }
  function addFloater(x, y, text, color = '#ffd15c') {
    floaters.push({ x, y, text, color, life: 1.6, max: 1.6, vy: -19 });
  }
  function celebrate() {
    for (let i = 0; i < 4; i++) {
      const x = rnd(120, 340), y = rnd(70, 160);
      fireworkBurst(x, y);
    }
  }
  function fireworkBurst(x, y) {
    const cols = ['#ffd15c', '#ff8f24', '#7ce4d4', '#b58ad9', '#fff3b0', '#a8e85a'];
    const col = cols[Math.floor(rnd(0, cols.length))];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 + rnd(-0.1, 0.1), sp = rnd(22, 52);
      emit({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 22, life: rnd(.8, 1.5), max: 1.5, size: 1 + (i % 2), color: i % 5 === 0 ? '#fff3b0' : col, alpha: 1, glow: true, drag: 2.2 });
    }
  }

  let smokeT = 0, bubbleT = 0, leafT = 0, fwT = 0;

  function updateAmbient(dt, t, state, title) {
    smokeT -= dt;
    if (smokeT <= 0) {
      smokeT = 0.42 + Math.random() * 0.2;
      emit({ x: 105 + rnd(-1, 1), y: 8 + rnd(-1, 1), vx: rnd(5, 10), vy: rnd(-11, -8), g: -1.5, life: rnd(2.2, 3.1), max: 3.1, size: 2 + (Math.random() > 0.5 ? 1 : 0), color: '#9384b4', alpha: .3, grow: 1.9 });
    }
    bubbleT -= dt;
    if (bubbleT <= 0) {
      bubbleT = 0.2 + Math.random() * 0.18;
      emit({ x: 333 + rnd(-6, 6), y: 83, vx: rnd(-3, 3), vy: rnd(-14, -7), g: 3, life: rnd(.45, .8), max: .8, size: 1 + (Math.random() > 0.6 ? 1 : 0), color: ['#a8e85a', '#d8f77a', '#7ce4d4'][Math.floor(rnd(0, 3))], alpha: .95, glow: true });
    }
    leafT -= dt;
    if (leafT <= 0) {
      leafT = 0.42 + Math.random() * 0.45;
      emit({ x: cam.x - 8 + rnd(0, view.w + 16), y: cam.y + rnd(-8, view.h * 0.55), vx: rnd(-16, -7), vy: rnd(7, 15), g: 1, life: rnd(3.2, 5), max: 5, size: 1, color: ['#ff8f24', '#e5561e', '#ffd15c', '#b2371c', '#8451b3'][Math.floor(rnd(0, 5))], alpha: .85, leaf: true, spin: rnd(2, 5), phase: rnd(0, 6) });
    }
    if (state && state.fireworks > 0) {
      fwT -= dt;
      if (fwT <= 0) { fwT = 0.26 + Math.random() * 0.2; fireworkBurst(rnd(90, 360), rnd(54, 156)); }
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt;
      if (p.drag) { p.vx *= Math.max(0, 1 - p.drag * dt); p.vy *= Math.max(0, 1 - p.drag * dt); }
      if (p.grow) p.size += p.grow * dt;
    }
    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i]; f.life -= dt; f.y += f.vy * dt; f.vy *= (1 - 1.4 * dt);
      if (f.life <= 0) floaters.splice(i, 1);
    }
  }

  // ---------- collision ----------
  function blocked(x, y) {
    // feet collider is a small 8x6 box; test five points
    const pts = [[x - 4, y - 5], [x + 4, y - 5], [x - 4, y], [x + 4, y], [x, y - 2]];
    for (const [px, py] of pts) {
      if (px < 8 || px > WORLD_W - 8 || py < 103 || py > WORLD_H - 5) return true;
      const ex = (px - POND.x) / 42, ey = (py - POND.y) / 32;
      if (ex * ex + ey * ey < 1) return true;
      for (const s of solids) if (px > s.x && px < s.x + s.w && py > s.y && py < s.y + s.h) return true;
    }
    return false;
  }
  function canStand(x, y) { return !blocked(x, y); }

  // ---------- resize ----------
  function resize() {
    const w = Math.max(300, window.innerWidth), h = Math.max(300, window.innerHeight);
    let scale = w <= 820 ? 2 : 3;
    if (w >= 1680 && h >= 900) scale = 4;
    if (w <= 380 && h <= 700) scale = 2;
    const cw = Math.ceil(w / scale), ch = Math.ceil(h / scale);
    canvas.width = cw; canvas.height = ch;
    ctx.imageSmoothingEnabled = false;
    view.w = cw; view.h = ch; view.scale = scale;
    if (!backdropPattern) backdropPattern = ctx.createPattern(backdrop, 'repeat');
    camInit = false;
  }

  function ambientAt(minutes) {
    const h = minutes / 60;
    if (h < 21) return 0.09 + (h - 18) / 3 * 0.10;
    if (h < 24) return 0.19 + (h - 21) / 3 * 0.09;
    if (h < 27) return 0.28;
    return 0.28 - (h - 27) / 3 * 0.07;
  }

  function drawBat(g, x, y, frame, scale, alpha) {
    const A = ['k.......k', 'kk.k.k.kk', 'kkkkkkkkk', '.kkkkkkk.', '...k.k...'];
    const B = ['...k.k...', '.kkkkkkk.', 'kkkkkkkkk', 'kk.....kk', 'k.......k'];
    const pat = frame ? B : A;
    g.globalAlpha = alpha; g.fillStyle = '#160d2c';
    for (let r = 0; r < pat.length; r++) for (let c = 0; c < pat[r].length; c++) {
      if (pat[r][c] === 'k') g.fillRect(Math.round(x + (c - 4) * scale), Math.round(y + (r - 2) * scale), Math.ceil(scale), Math.ceil(scale));
    }
    g.globalAlpha = 1;
  }

  function drawSoil(g, tile, tx, ty, t) {
    const x = tx * 16, y = ty * 16;
    if (!tile.tilled) return;
    const wet = tile.crop && tile.crop.watered;
    rr(g, x, y, 16, 16, wet ? '#352534' : '#5c3a35');
    // furrowed rows
    for (let row = 1; row < 15; row += 4) {
      rr(g, x + 1, y + row + 1, 14, 1, wet ? '#251a2c' : '#452a2d');
      rr(g, x + 2, y + row, 10, 1, wet ? '#483449' : '#7a503f');
      rr(g, x + 11, y + row, 2, 1, wet ? '#3d2c40' : '#6a4538');
    }
    rr(g, x, y, 1, 16, wet ? '#2a1c2d' : '#4a2d30'); rr(g, x + 15, y, 1, 16, wet ? '#2a1c2d' : '#4a2d30');
    if (wet) {
      rr(g, x + 3, y + 3, 2, 1, '#5d95a8'); rr(g, x + 10, y + 7, 1, 1, '#73c6cf'); rr(g, x + 5, y + 11, 1, 1, '#5d95a8');
    }
    // little stones / leaf bits
    if ((tx * 7 + ty * 3) % 5 === 0) { rr(g, x + 3, y + 13, 2, 1, '#7f6d77'); }
  }

  function drawSparkle(g, x, y, size, color, alpha = 1) {
    g.globalAlpha = alpha; g.fillStyle = color;
    g.fillRect(Math.round(x) - size, Math.round(y), size * 2 + 1, 1);
    g.fillRect(Math.round(x), Math.round(y) - size, 1, size * 2 + 1);
    if (size > 1) { g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); g.fillStyle = '#fff8e6'; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
    g.globalAlpha = 1;
  }

  function render(opts) {
    const { state, player, t, dt, title, target } = opts;
    const touchMode = document.body.classList.contains('touch-mode');
    const w = view.w, h = view.h;

    // camera
    let camTX, camTY;
    if (title) {
      camTX = w >= WORLD_W ? -(w - WORLD_W) / 2 : (WORLD_W - w) / 2;
      camTY = h >= WORLD_H ? -(h - WORLD_H) / 2 : (WORLD_H - h) / 2;
    } else {
      camTX = w >= WORLD_W ? -(w - WORLD_W) / 2 : clamp(player.x - w / 2, 0, WORLD_W - w);
      if (touchMode && h > WORLD_H + 12) {
        const reserve = 132;
        const base = -46;
        const minCam = player.y - (h - reserve);
        camTY = Math.max(base, minCam);
        camTY = Math.min(camTY, WORLD_H - h + 140);
      } else {
        // Frame the farmer around mid-screen, but keep feet + the tile below above the dock.
        // The camera may pan past the south edge, so the bottom controls sit over backdrop.
        const vhCss = window.innerHeight || h * view.scale;
        const s = view.scale;
        const shortLandscape = touchMode && vhCss <= 540;
        const bottomCss = shortLandscape ? 74 : touchMode ? 319 : 140;
        const feetCss = Math.min(vhCss * 0.53, Math.max(vhCss * 0.35, vhCss - bottomCss - 56));
        camTY = player.y - feetCss / s;
        const maxY = WORLD_H - 5 - feetCss / s;
        camTY = clamp(camTY, -10, Math.max(-10, maxY));
      }
    }
    if (!camInit) { cam.x = camTX; cam.y = camTY; camInit = true; }
    else {
      const k = Math.min(1, dt * 7);
      cam.x += (camTX - cam.x) * k; cam.y += (camTY - cam.y) * k;
    }
    if (Math.abs(cam.x - camTX) < 0.08) cam.x = camTX;
    if (Math.abs(cam.y - camTY) < 0.08) cam.y = camTY;
    const camX = Math.round(cam.x), camY = Math.round(cam.y);

    // backdrop & terrain
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = backdropPattern || '#14262a';
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(-camX, -camY);
    ctx.drawImage(terrain, 0, 0);

    // bats glide behind rooftops
    for (const b of bats) {
      const bx = ((b.x + t * b.speed * b.dir) % (WORLD_W + 60) + (WORLD_W + 60)) % (WORLD_W + 60) - 30;
      const by = b.y + Math.sin(t * 1.8 + b.phase) * 2.5 + (b.dir < 0 ? 0 : 0);
      drawBat(ctx, bx, by, Math.floor(t * 7 + b.phase) % 2, b.scale, 0.88);
    }

    // tilled soil overlays
    for (let j = 0; j < FIELD.rows; j++) for (let i = 0; i < FIELD.cols; i++) {
      const tile = state.tiles[j * FIELD.cols + i];
      if (tile.tilled) drawSoil(ctx, tile, FIELD.x + i, FIELD.y + j, t);
    }

    // gather drawables sorted by base Y
    const items = propData.props.map(p => ({ y: p.baseY, prop: p }));
    for (let j = 0; j < FIELD.rows; j++) for (let i = 0; i < FIELD.cols; i++) {
      const tile = state.tiles[j * FIELD.cols + i];
      if (tile.crop) {
        const tx = FIELD.x + i, ty = FIELD.y + j, crop = tile.crop, def = CROP_DEFS[crop.type];
        items.push({ y: ty * 16 + 15.5, crop, tx, ty, mature: crop.stage >= def.maxStage });
      }
    }
    items.push({ y: player.y, player: true });
    items.sort((a, b) => a.y - b.y);
    for (const it of items) {
      if (it.prop) {
        const p = it.prop;
        ctx.drawImage(p.canvas, Math.round(p.x - p.ax), Math.round(p.y - p.ay));
      } else if (it.crop) {
        drawCrop(ctx, it.crop.type, it.crop.stage, it.tx, it.ty, t, it.mature);
      } else if (it.player) {
        drawPlayer(ctx, player.x, player.y, player.dir, player.moving, player.phase, t);
      }
    }

    // ambient darkness for the look of the night
    const lookTime = title ? 22.7 * 60 : state.time;
    const amb = ambientAt(lookTime);
    ctx.fillStyle = `rgba(11,6,44,${amb})`;
    ctx.fillRect(camX - 6, camY - 6, w + 12, h + 12);
    if (!title) {
      const hr = state.time / 60;
      if (hr < 20.5) { ctx.fillStyle = `rgba(255,120,60,${(20.5 - hr) * 0.018})`; ctx.fillRect(camX - 6, camY - 6, w + 12, h + 12); }
      if (hr > 27) { ctx.fillStyle = `rgba(130,100,200,${(hr - 27) * 0.014})`; ctx.fillRect(camX - 6, camY - 6, w + 12, h + 12); }
    }
    const nightK = clamp((amb - 0.06) / 0.2, 0, 1);
    const lightMul = 0.42 + nightK * 0.78;

    // collect lights for this frame
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    let li = 0;
    for (const l of staticLights) {
      const flick = 1 + (l.flicker || 0) * Math.sin(t * (l.speed || 2.5) + li * 1.7);
      const alpha = clamp(l.a * lightMul * flick, 0, 1);
      ctx.globalAlpha = alpha;
      ctx.drawImage(l.glow, Math.round(l.x - l.r), Math.round(l.y - l.r), l.r * 2, l.r * 2);
      li++;
    }
    // glow from ripe crops
    for (let j = 0; j < FIELD.rows; j++) for (let i = 0; i < FIELD.cols; i++) {
      const tile = state.tiles[j * FIELD.cols + i];
      if (!tile.crop) continue;
      const def = CROP_DEFS[tile.crop.type];
      if (tile.crop.stage < def.maxStage) continue;
      const gx = (FIELD.x + i) * 16 + 8, gy = (FIELD.y + j) * 16 + 8;
      const isGhost = tile.crop.type === 'ghost';
      const r = isGhost ? 25 : 17;
      ctx.globalAlpha = clamp((isGhost ? 0.32 : 0.2) * lightMul * (0.8 + 0.2 * Math.sin(t * 2.3 + i + j)), 0, 1);
      ctx.drawImage(isGhost ? glowCyan : glowWarm, Math.round(gx - r), Math.round(gy - r), r * 2, r * 2);
    }
    // little lantern glow around the farmer
    if (!title) {
      const pr = 26;
      ctx.globalAlpha = clamp(0.24 * lightMul, 0, 1);
      ctx.drawImage(glowWarm, Math.round(player.x - pr), Math.round(player.y - 12 - pr), pr * 2, pr * 2);
    }
    ctx.restore();

    // target reticle brackets
    if (!title && target && target.tx !== undefined) {
      const x = target.tx * 16, y = target.ty * 16;
      const pulse = 0.66 + 0.34 * Math.sin(t * 6);
      ctx.globalAlpha = pulse; ctx.fillStyle = target.color || '#ffe6a8';
      const L = 4;
      for (const [ox, oy, sx, sy] of [[0, 0, 1, 1], [15, 0, -1, 1], [0, 15, 1, -1], [15, 15, -1, -1]]) {
        ctx.fillRect(x + ox - (sx < 0 ? L - 1 : 0), y + oy, L, 1);
        ctx.fillRect(x + ox, y + oy - (sy < 0 ? L - 1 : 0), 1, L);
      }
      ctx.globalAlpha = 1;
    }

    // sparkle markers on ripe crops
    for (let j = 0; j < FIELD.rows; j++) for (let i = 0; i < FIELD.cols; i++) {
      const tile = state.tiles[j * FIELD.cols + i];
      if (!tile.crop) continue;
      const def = CROP_DEFS[tile.crop.type];
      if (tile.crop.stage < def.maxStage) continue;
      const tx = (FIELD.x + i) * 16, ty = (FIELD.y + j) * 16;
      const cyan = tile.crop.type === 'ghost';
      const tw1 = 0.5 + 0.5 * Math.sin(t * 4.2 + i * 1.7 + j);
      const tw2 = 0.5 + 0.5 * Math.sin(t * 3.4 + i * 2.3 + j + 2);
      drawSparkle(ctx, tx + 2, ty + 4, 1, cyan ? '#bff3ef' : '#ffe08a', 0.35 + tw1 * 0.65);
      drawSparkle(ctx, tx + 13, ty + 9 + (cyan ? -5 : -4), 1, cyan ? '#e6fbf5' : '#ffd15c', 0.25 + tw2 * 0.7);
      if (tw1 > 0.8) drawSparkle(ctx, tx + 7, ty - 2, 1, '#fff8e6', 1);
    }

    // particles: smoke, leaves, dirt, sparkles, fireworks
    for (const p of parts) {
      const k = p.life / p.max;
      let a = p.alpha * Math.pow(clamp(k, 0, 1), p.glow ? 0.9 : 0.85);
      if (p.leaf) {
        const wob = Math.sin(t * p.spin + p.phase) * 2;
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        if (Math.sin(t * 3 + p.phase) > 0) ctx.fillRect(Math.round(p.x + wob), Math.round(p.y), 2, 1);
        else ctx.fillRect(Math.round(p.x + wob), Math.round(p.y), 1, 2);
        continue;
      }
      if (p.glow) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = a * 0.7;
        ctx.drawImage(glowSmall, Math.round(p.x - 5), Math.round(p.y - 5), 10, 10);
        ctx.restore();
        ctx.globalAlpha = a; ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      } else {
        ctx.globalAlpha = a; ctx.fillStyle = p.color;
        const s = Math.round(p.size);
        if (p.grow) { ctx.fillRect(Math.round(p.x - s / 2), Math.round(p.y - s / 2), s, s); ctx.fillRect(Math.round(p.x - s / 2 + 1), Math.round(p.y - s / 2 - 1), Math.max(1, s - 2), Math.max(1, s - 2)); }
        else ctx.fillRect(Math.round(p.x), Math.round(p.y), s, Math.max(1, s - 1));
      }
    }
    ctx.globalAlpha = 1;

    // fireflies
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const f of fireflies) {
      const fx = f.x + Math.sin(t * f.speed + f.phase) * f.amp;
      const fy = f.y + Math.cos(t * f.speed * 0.73 + f.phase) * f.amp * 0.55;
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.3 + f.phase * 2));
      ctx.globalAlpha = clamp(tw * (0.45 + 0.55 * nightK), 0, 1);
      ctx.drawImage(glowSmall, Math.round(fx - 6), Math.round(fy - 6), 12, 12);
      ctx.fillStyle = f.warm ? '#ffe08a' : '#d6ff9a';
      ctx.fillRect(Math.round(fx), Math.round(fy), 1, 1);
    }
    ctx.restore();

    // floating pickup texts
    if (floaters.length) {
      ctx.font = '8px "Press Start 2P", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const f of floaters) {
        const k = f.life / f.max;
        ctx.globalAlpha = clamp(k * 3.2, 0, 1);
        ctx.fillStyle = '#140c24';
        ctx.fillText(f.text, Math.round(f.x) + 1, Math.round(f.y) + 1);
        ctx.fillText(f.text, Math.round(f.x) - 1, Math.round(f.y) + 1);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, Math.round(f.x), Math.round(f.y));
      }
      ctx.globalAlpha = 1;
    }

    ctx.restore();
    updateAmbient(Math.min(dt, 0.05), t, state, title);
  }

  // project a world point into viewport CSS coordinates (for DOM prompt placement)
  function project(wx, wy) {
    const rect = canvas.getBoundingClientRect();
    const cx = Math.round(cam.x), cy = Math.round(cam.y);
    return {
      x: rect.left + ((wx - cx) / view.w) * rect.width,
      y: rect.top + ((wy - cy) / view.h) * rect.height
    };
  }

  return { view, cam, resize, render, canStand, spawnBurst, addFloater, celebrate, project, fireworkBurst };
}
