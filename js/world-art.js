// World backdrop and hand-built pixel props for Hollow Harvest.
import { P, makeCanvas, rr, disc, oval, pixelLine, miniText, drawPumpkin, rng, makeGlowCanvas } from './sprites.js';

export const COLS = 28, ROWS = 17, TILE = 16, WORLD_W = COLS * TILE, WORLD_H = ROWS * TILE;

export const FIELD = { x: 9, y: 8, cols: 10, rows: 5 }; // tiles 9..18, 8..12
export const DOOR = { x: 72, y: 98 };
export const SHOP_DOOR = { x: 384, y: 98 };
export const POND = { x: 72, y: 190, rx: 40, ry: 30 };
export const SCARECROW = { x: 316, y: 154 };

const inFieldRect = (px, py, pad = 0) =>
  px >= FIELD.x * TILE - pad && px < (FIELD.x + FIELD.cols) * TILE + pad &&
  py >= FIELD.y * TILE - pad && py < (FIELD.y + FIELD.rows) * TILE + pad;

// ---------------- Terrain ----------------
export function buildTerrain() {
  const c = makeCanvas(WORLD_W, WORLD_H), g = c.getContext('2d');
  const r = rng(1337);

  // Grass everywhere below the horizon.
  rr(g, 0, 26, WORLD_W, WORLD_H - 26, P.grass);
  // Sky band with stepped bands.
  rr(g, 0, 0, WORLD_W, 10, '#160d33');
  rr(g, 0, 10, WORLD_W, 9, '#211346');
  rr(g, 0, 19, WORLD_W, 8, '#30195a');
  rr(g, 0, 27, WORLD_W, 7, '#44236e');
  // stars
  for (let i = 0; i < 70; i++) {
    const sx = Math.floor(r() * WORLD_W), sy = Math.floor(r() * 25);
    const tw = r();
    rr(g, sx, sy, tw > 0.82 ? 2 : 1, 1, tw > 0.7 ? '#ffe9b0' : tw > 0.35 ? '#c6b4ee' : '#8a72c7');
  }
  // pixel moon + halo
  const mx = 292, my = 14;
  g.save();
  g.globalAlpha = 0.22; disc(g, mx, my, 19, '#f6d98f'); g.globalAlpha = 0.25; disc(g, mx, my, 15, '#ffe7a8'); g.restore();
  disc(g, mx, my, 11, P.ink); disc(g, mx, my, 10, '#f5e2ae'); disc(g, mx - 2, my - 2, 8, '#fff0c4');
  disc(g, mx + 4, my - 1, 2, '#e4c98a'); disc(g, mx - 3, my + 4, 2, '#e4c98a'); disc(g, mx + 1, my + 5, 1, '#e4c98a');
  // drifting pixel cloud near moon
  rr(g, mx - 28, my + 7, 26, 2, '#3a2465'); rr(g, mx - 22, my + 5, 16, 2, '#47307b'); rr(g, mx - 16, my + 9, 24, 2, '#2c1a52');
  rr(g, mx + 15, my - 9, 22, 2, '#362059'); rr(g, mx + 20, my - 11, 12, 2, '#3f2867');

  // Horizon pine silhouettes (behind buildings).
  for (let x = -8; x < WORLD_W + 10; x += 11) {
    const h = 12 + Math.floor(r() * 18), base = 38 + Math.floor(r() * 4), w = 6 + Math.floor(r() * 5);
    for (let k = 0; k < 3; k++) {
      const yTop = base - h + k * Math.floor(h * 0.24), ww = Math.floor(w * (0.5 + k * 0.22));
      g.fillStyle = k % 2 ? '#1b2038' : '#191a31';
      for (let yy = 0; yy < h / 2.1; yy++) {
        const half = Math.round((yy / (h / 2.1)) * ww + 1);
        g.fillRect(Math.round(x - half), Math.round(yTop + yy), half * 2 + 1, 1);
      }
    }
  }
  // forest floor blend under horizon
  rr(g, 0, 34, WORLD_W, 10, '#1c302d');
  for (let i = 0; i < 120; i++) rr(g, Math.floor(r() * WORLD_W), 30 + Math.floor(r() * 15), 2, 1, r() > 0.5 ? '#223b35' : '#182a29');

  // Grass texture: tile patches, tufts, flowers, fallen leaves.
  for (let y = 32; y < WORLD_H; y += 8) for (let x = 0; x < WORLD_W; x += 8) {
    if (r() < 0.33) rr(g, x + Math.floor(r() * 5), y + Math.floor(r() * 5), 2 + Math.floor(r() * 3), 1, r() > 0.5 ? P.grassHi : '#223f38');
  }
  for (let i = 0; i < 260; i++) {
    const x = Math.floor(r() * WORLD_W), y = 36 + Math.floor(r() * (WORLD_H - 40));
    const t = r();
    if (t < 0.55) { rr(g, x, y, 1, 2, P.grassHi); rr(g, x + 2, y + 1, 1, 2, '#4f7b64'); rr(g, x - 1, y + 2, 1, 1, P.grassDark); }
    else if (t < 0.8) { rr(g, x, y, 2, 1, r() > 0.5 ? P.pumpkin : P.ember); rr(g, x + 1, y + 1, 1, 1, P.rust); }
    else if (t < 0.92) { rr(g, x, y, 1, 2, P.bone); rr(g, x - 1, y, 1, 1, P.lilac); rr(g, x + 1, y, 1, 1, P.lilac); }
    else { rr(g, x, y, 3, 1, P.barkDark); rr(g, x + 1, y - 1, 1, 1, P.bark); }
  }

  // helper: rounded dirt path blob
  const pathTile = (x, y) => {
    rr(g, x, y, 16, 16, '#6a4a3c');
    rr(g, x, y, 16, 2, '#7a5745');
    for (let i = 0; i < 4; i++) rr(g, x + Math.floor(r() * 14), y + 3 + Math.floor(r() * 11), 2, 1, r() > 0.5 ? '#8b6650' : '#573a37');
    if (r() < 0.4) rr(g, x + Math.floor(r() * 12), y + Math.floor(r() * 12), 3, 2, '#7f5d4b');
  };
  // Main path under house and shop (row 6)
  for (let x = 40; x < 416; x += 16) for (let y = 96; y < 112; y += 16) pathTile(x, y);
  rr(g, 36, 96, 4, 16, '#4b3339'); rr(g, 416, 96, 4, 16, '#4b3339');
  // little stubs to the doors
  for (let x = 56; x < 88; x += 16) for (let y = 96; y < 96; y += 16) pathTile(x, y);
  // hedge along path edges
  for (let x = 44; x < 416; x += 16) {
    if (x < 128 || x > 304) {
      if (r() < 0.7) { rr(g, x, 112, 6, 2, '#3d2a30'); rr(g, x + 1, 111, 4, 1, '#5a3a39'); }
      if (r() < 0.6) { rr(g, x + 5, 94, 6, 2, '#33232e'); rr(g, x + 7, 93, 3, 1, '#4b3238'); }
    }
  }
  // Field-top & bottom entry tiles through the fence gaps
  pathTile(208, 112); pathTile(224, 112); pathTile(208, 208); pathTile(224, 208);
  // South path from field to bottom edge
  for (let y = 224; y < WORLD_H; y += 16) for (let x = 208; x < 240; x += 16) pathTile(x, y);

  // Field soil bed (untilled tiles get this look)
  rr(g, 144, 128, 160, 80, '#47303e');
  for (let y = 128; y < 208; y += 16) for (let x = 144; x < 288; x += 16) {
    rr(g, x, y, 16, 16, r() > 0.5 ? '#4a323f' : '#432d3b');
    for (let i = 0; i < 5; i++) rr(g, x + Math.floor(r() * 14), y + Math.floor(r() * 14), 2, 1, r() > 0.5 ? '#5a3d47' : '#372431');
    if (r() < 0.28) { rr(g, x + 3 + Math.floor(r() * 8), y + 5 + Math.floor(r() * 6), 2, 2, '#7c6a70'); rr(g, x + 3, y + 5, 1, 1, '#9b888c'); }
    if (r() < 0.22) { rr(g, x + 8 + Math.floor(r() * 4), y + 3, 1, 2, P.leafDark); rr(g, x + 7, y + 2, 2, 1, P.leaf); }
  }

  // Graveyard ground
  oval(g, 384, 224, 51, 42, '#2a2d3e');
  oval(g, 384, 224, 45, 36, '#303446');
  for (let i = 0; i < 50; i++) {
    const x = 340 + Math.floor(r() * 90), y = 190 + Math.floor(r() * 70);
    rr(g, x, y, 2, 1, r() > 0.5 ? '#3b4056' : '#232638');
  }
  for (let i = 0; i < 6; i++) {
    const x = 342 + Math.floor(r() * 84), y = 194 + Math.floor(r() * 60);
    rr(g, x, y, 1, 5, P.bone); rr(g, x - 1, y, 3, 1, P.bone); rr(g, x - 1, y + 4, 3, 1, P.bone);
  }

  // Pond with banks, lily pads and stepping dock
  oval(g, POND.x, POND.y, POND.rx + 6, POND.ry + 5, '#3a3a3b');
  oval(g, POND.x, POND.y, POND.rx + 3, POND.ry + 3, '#57554e');
  oval(g, POND.x, POND.y, POND.rx, POND.ry, '#0d3449');
  oval(g, POND.x - 2, POND.y + 2, POND.rx - 6, POND.ry - 5, '#12475c');
  oval(g, POND.x - 7, POND.y + 5, POND.rx - 18, POND.ry - 12, '#175e6c');
  // ripples
  for (let i = 0; i < 12; i++) {
    const rx = 40 + Math.floor(r() * 62), ry = 168 + Math.floor(r() * 44);
    if (Math.hypot((rx - 72) / 34, (ry - 190) / 24) < 0.86) rr(g, rx, ry, 4 + Math.floor(r() * 6), 1, r() > 0.5 ? '#3a9ea6' : '#2a8494');
  }
  // top glints
  rr(g, 48, 170, 5, 1, P.cyan); rr(g, 72, 176, 3, 1, P.cyan); rr(g, 92, 174, 4, 1, '#5bc9c6');
  // lily pads + lotus
  const pad = (x, y) => { oval(g, x, y, 5, 3, '#1f5b46'); rr(g, x - 2, y - 3, 3, 1, '#40895a'); rr(g, x + 1, y + 2, 3, 1, '#174438'); };
  pad(50, 196); pad(97, 198); pad(64, 208);
  rr(g, 65, 205, 2, 2, P.bone); rr(g, 64, 207, 4, 1, '#e8a6c9'); rr(g, 66, 204, 2, 1, P.gold);
  // dock posts
  rr(g, 102, 178, 16, 5, P.barkDark); rr(g, 102, 178, 16, 1, P.bark); rr(g, 102, 182, 16, 1, P.ink);
  rr(g, 104, 175, 2, 10, P.bark); rr(g, 115, 176, 2, 8, P.bark); rr(g, 105, 174, 1, 2, P.barkDark);
  // reeds on the bank
  for (const [rx, ry] of [[36, 174], [41, 170], [109, 181], [37, 199], [110, 198]]) {
    rr(g, rx, ry - 8, 1, 9, '#4e7852'); rr(g, rx + 2, ry - 6, 1, 7, '#3d6648'); rr(g, rx, ry - 9, 2, 3, '#6b4630');
  }

  // Fences around the field, with openings at the top and bottom center.
  const fenceTop = (x, y, len) => {
    rr(g, x, y + 4, len, 2, P.ink); rr(g, x, y + 5, len, 1, P.bark);
    rr(g, x, y + 8, len, 2, P.ink); rr(g, x, y + 8, len, 1, P.barkDark);
    for (let px = x; px <= x + len - 6; px += 16) {
      rr(g, px, y - 2, 6, 14, P.ink); rr(g, px + 1, y - 1, 4, 12, P.bark); rr(g, px + 1, y - 1, 1, 5, '#7a5140');
      rr(g, px + 2, y - 3, 2, 2, P.ink); rr(g, px + 2, y - 2, 2, 1, P.bark);
    }
  };
  const fenceBottom = (x, y, len) => {
    rr(g, x, y, len, 2, P.ink); rr(g, x, y + 1, len, 1, P.bark);
    rr(g, x, y + 5, len, 2, P.ink); rr(g, x + 1, y + 5, len - 2, 1, P.barkDark);
    for (let px = x; px <= x + len - 6; px += 16) {
      rr(g, px, y - 3, 6, 14, P.ink); rr(g, px + 1, y - 2, 4, 12, P.bark); rr(g, px + 1, y - 2, 1, 5, '#7a5140');
      rr(g, px + 2, y - 4, 2, 2, P.ink); rr(g, px + 2, y - 3, 2, 1, P.bark);
    }
  };
  // top: 128..200 and 232..304 (wide gate gap in the middle)
  fenceTop(128, 110, 72); fenceTop(232, 110, 72);
  fenceBottom(128, 208, 72); fenceBottom(232, 208, 72);
  // sides
  for (let y = 110; y < 224; y += 16) {
    for (const px of [126, 297]) {
      rr(g, px, y + 2, 7, 14, P.ink); rr(g, px + 1, y + 3, 5, 12, P.bark); rr(g, px + 1, y + 3, 2, 4, '#7a5140');
      rr(g, px + 2, y + 1, 3, 2, P.ink); rr(g, px + 2, y + 2, 3, 1, P.bark);
    }
  }
  rr(g, 126, 122, 7, 92, 'rgba(20,12,36,.0)');
  // gate posts with tiny skull-ish caps
  for (const [px, py] of [[198, 108], [228, 108], [198, 210], [228, 210]]) {
    rr(g, px, py - 4, 8, 16, P.ink); rr(g, px + 1, py - 3, 6, 14, P.bark); rr(g, px + 1, py - 3, 2, 5, '#7a5140');
    rr(g, px + 2, py - 7, 4, 4, P.ink); rr(g, px + 2, py - 6, 3, 3, P.bone); rr(g, px + 3, py - 5, 1, 1, P.ink);
  }
  // leaves blown across paths
  for (let i = 0; i < 34; i++) {
    const x = 50 + Math.floor(r() * 350), y = 98 + Math.floor(r() * 12);
    if (!inFieldRect(x, y)) rr(g, x, y, 2, 1, [P.pumpkin, P.ember, P.gold, P.rust][Math.floor(r() * 4)]);
  }
  // Web in the top-left corner
  for (let i = 0; i < 6; i++) { rr(g, 2 + i * 3, 2, 1, i * 2 + 2, '#5b4984'); rr(g, 2, 2 + i * 3, i * 2 + 2, 1, '#5b4984'); }

  return c;
}

// ---------------- Prop helpers ----------------
function makeProp(x, y, w, h, ax, ay, draw) {
  const c = makeCanvas(w, h), g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  draw(g, ax, ay);
  return { x, y, canvas: c, ax, ay, baseY: y };
}

function drawHouse(g, ax, ay) {
  // ax,ay = local anchor for world (72,98); canvas 128x106
  const cx = ax, by = ay; // bottom
  oval(g, cx, by - 2, 49, 6, 'rgba(8,4,20,.4)');
  // stone foundation
  rr(g, cx - 43, by - 15, 86, 13, P.ink);
  for (let x = cx - 42; x < cx + 42; x += 12) {
    rr(g, x, by - 14, 11, 6, '#6c6385'); rr(g, x + 2, by - 13, 5, 1, '#8c82a6');
    rr(g, x, by - 8, 11, 6, '#59516f'); rr(g, x + 3, by - 7, 4, 1, '#736a8f');
  }
  // wall
  rr(g, cx - 40, by - 48, 80, 35, P.ink);
  rr(g, cx - 39, by - 47, 78, 33, '#3e2a5c');
  rr(g, cx - 38, by - 46, 76, 4, '#4d3471');
  // timber framing and panels
  for (const px of [cx - 38, cx - 26, cx + 22, cx + 34]) { rr(g, px, by - 46, 4, 32, '#2a1a42'); rr(g, px, by - 46, 1, 32, '#5a3d7d'); }
  rr(g, cx - 38, by - 28, 76, 3, '#2a1a42'); rr(g, cx - 38, by - 27, 76, 1, '#5a3d7d');
  // plaster highlights
  rr(g, cx - 21, by - 40, 4, 9, '#49336c'); rr(g, cx + 25, by - 40, 5, 9, '#49336c');

  // Shingled crooked roof
  const peak = 7, eave = by - 37, halfTop = 5, halfBot = 62;
  // roof shadow/under-eave
  for (let y = peak; y <= eave; y++) {
    const t = (y - peak) / (eave - peak);
    const half = Math.round(halfTop + (halfBot - halfTop) * t);
    const wob = Math.round(Math.sin(t * 3.2) * 2.2);
    const lx = cx - half + wob, width = half * 2;
    if (y === peak || y === eave) { rr(g, lx - 1, y, width + 2, 1, P.ink); continue; }
    const band = Math.floor((y - peak) / 6) % 2;
    rr(g, lx, y, width, 1, band ? '#5a3286' : '#4d2a77');
    rr(g, lx, y, 3, 1, '#7b4cae');
    // shingle ticks
    if ((y - peak) % 6 === 5) {
      for (let sx = lx + 6 + (band ? 5 : 0); sx < lx + width - 5; sx += 10) rr(g, sx, y, 1, 2, '#341c58');
    }
    rr(g, lx - 1, y, 2, 1, P.ink); rr(g, lx + width - 1, y, 2, 1, P.ink);
  }
  // eave lip
  const eaveWob = Math.round(Math.sin(3.2) * 2.2);
  rr(g, cx - halfBot + eaveWob - 2, eave, halfBot * 2 + 4, 4, P.ink);
  rr(g, cx - halfBot + eaveWob + 1, eave + 1, halfBot * 2 - 2, 1, '#7b4cae');
  // ridge cap detail
  rr(g, cx - 5, peak - 2, 10, 3, P.ink); rr(g, cx - 3, peak - 1, 6, 1, P.gold);
  rr(g, cx + 2, peak - 5, 1, 5, P.ink); rr(g, cx + 3, peak - 5, 3, 2, P.pumpkin); rr(g, cx + 4, peak - 6, 1, 1, P.leaf);

  // Chimney (stone, crooked cap)
  rr(g, cx + 28, 20, 14, 30, P.ink);
  for (let y = 22; y < 50; y += 6) {
    rr(g, cx + 29, y, 12, 5, (y / 6 | 0) % 2 ? '#6b6384' : '#59516f');
    rr(g, cx + 31 + ((y / 6 | 0) % 3) * 2, y + 1, 4, 1, '#8c82a6');
    rr(g, cx + 35, y + 4, 5, 1, '#403a59');
  }
  rr(g, cx + 26, 17, 18, 5, P.ink); rr(g, cx + 27, 18, 16, 3, '#7a7194'); rr(g, cx + 27, 18, 16, 1, '#9b91b5');
  rr(g, cx + 40, 10, 3, 7, P.ink); rr(g, cx + 40, 10, 2, 6, '#6b6384'); // bent pipe

  // Attic window
  disc(g, cx, 37, 8, P.ink); disc(g, cx, 37, 6, '#ffc857'); rr(g, cx, 31, 1, 12, '#3a1e2c'); rr(g, cx - 6, 37, 12, 1, '#3a1e2c');
  disc(g, cx - 2, 34, 2, '#ffe39a'); rr(g, cx - 7, 36, 14, 1, '#3a1e2c');

  // Windows
  const windowAt = (wx, wy, w, h) => {
    rr(g, wx - 2, wy - 2, w + 4, h + 4, P.ink);
    rr(g, wx, wy, w, h, '#ffc857'); rr(g, wx + 1, wy + 1, w - 2, 4, '#ffe291');
    rr(g, wx, wy + Math.floor(h * 0.6), w, Math.ceil(h * 0.4), '#f29a2e');
    rr(g, wx + Math.floor(w / 2) - 1, wy, 2, h, '#3a1e2c'); rr(g, wx, wy + Math.floor(h / 2) - 1, w, 2, '#3a1e2c');
    rr(g, wx - 3, wy + h + 2, w + 6, 3, P.ink); rr(g, wx - 2, wy + h + 2, w + 4, 1, '#6d4b5e');
    // planter box
    rr(g, wx - 2, wy + h + 5, w + 4, 4, P.ink); rr(g, wx - 1, wy + h + 5, w + 2, 3, P.bark);
    rr(g, wx + 2, wy + h + 3, 3, 3, P.pumpkin); rr(g, wx + 3, wy + h + 2, 1, 1, P.leafDark);
    rr(g, wx + w - 7, wy + h + 2, 2, 4, P.toxic); rr(g, wx + w - 9, wy + h + 4, 2, 2, P.leaf); rr(g, wx + w - 5, wy + h + 4, 2, 2, '#8a5ec0');
  };
  windowAt(cx - 34, by - 42, 14, 13);
  windowAt(cx + 20, by - 42, 14, 13);
  // cat silhouette in left window
  rr(g, cx - 24, by - 36, 5, 5, '#2a1430'); rr(g, cx - 25, by - 39, 2, 3, '#2a1430'); rr(g, cx - 21, by - 39, 2, 3, '#2a1430');
  rr(g, cx - 23, by - 34, 1, 1, P.gold); rr(g, cx - 21, by - 34, 1, 1, P.gold);

  // Door with arched top
  rr(g, cx - 12, by - 30, 24, 29, P.ink);
  for (let i = 0; i < 5; i++) rr(g, cx - 10 + i, by - 31 - i, 20 - i * 2, 1, P.ink);
  rr(g, cx - 10, by - 27, 20, 26, '#4d2f4a');
  for (let i = 0; i < 4; i++) rr(g, cx - 9 + i, by - 27 - i, 18 - i * 2, 1, '#4d2f4a');
  rr(g, cx - 9, by - 29, 2, 27, '#6d4666'); rr(g, cx - 2, by - 30, 1, 28, '#2d1932'); rr(g, cx + 3, by - 30, 1, 28, '#2d1932');
  // door window
  rr(g, cx - 5, by - 22, 10, 9, P.ink); rr(g, cx - 4, by - 21, 8, 7, '#ffc857'); rr(g, cx - 1, by - 21, 2, 7, '#3a1e2c'); rr(g, cx - 4, by - 18, 8, 1, '#3a1e2c');
  rr(g, cx - 4, by - 21, 3, 2, '#ffe6a6');
  // knob + hinges
  rr(g, cx + 6, by - 11, 2, 2, P.gold); rr(g, cx - 10, by - 20, 3, 2, '#30203c'); rr(g, cx - 10, by - 7, 3, 2, '#30203c');
  // step + crate with carved pumpkin
  rr(g, cx - 15, by - 3, 30, 4, P.ink); rr(g, cx - 14, by - 3, 28, 2, '#8b7f9f'); rr(g, cx - 13, by - 1, 26, 1, '#5e5474');
  drawPumpkin(g, cx + 30, by - 1, 13, { face: true });
  drawPumpkin(g, cx + 38, by + 1, 8, { face: false });
  drawPumpkin(g, cx - 33, by + 1, 8, { face: false });
  // tiny HOME plaque
  rr(g, cx - 13, by - 45, 26, 10, P.ink); rr(g, cx - 12, by - 44, 24, 8, '#6b4a35'); rr(g, cx - 12, by - 44, 24, 1, '#8f6a4c');
  miniText(g, 'HOME', cx - 9, by - 42, P.bone, 1);
  // cobweb on eave corner
  for (let i = 0; i < 4; i++) { rr(g, cx - 48 + i * 3, eave + 4, 1, i + 1, '#6e5a91'); rr(g, cx - 48, eave + 4 + i * 2, i * 3 + 1, 1, '#6e5a91'); }
}

function drawShop(g, ax, ay) {
  const cx = ax, by = ay; // world (384, 98) -> local (68,100)
  oval(g, cx, by - 2, 58, 7, 'rgba(8,4,20,.42)');
  // back wall and shelves
  rr(g, cx - 46, 36, 92, 58, P.ink);
  rr(g, cx - 45, 37, 90, 56, '#251642');
  rr(g, cx - 43, 40, 86, 3, '#3e2767');
  for (const sy of [55, 67, 78]) { rr(g, cx - 42, sy, 84, 2, '#4b2f74'); rr(g, cx - 42, sy + 2, 84, 1, '#1a0f30'); }
  const r = rng(88);
  // potion bottles on shelves
  for (const sy of [55, 67]) {
    for (let x = cx - 38; x < cx + 38; x += 9) {
      if (Math.abs(x - cx) < 10) continue;
      const col = [P.toxic, P.violet, P.cyan, P.pumpkin, '#e56da6', P.gold][Math.floor(r() * 6)];
      const hh = 5 + Math.floor(r() * 3);
      rr(g, x + 1, sy - hh, 4, hh, P.ink); rr(g, x + 2, sy - hh + 1, 2, hh - 2, col); rr(g, x + 2, sy - hh, 2, 2, '#d8c7a8'); rr(g, x + 2, sy - hh + 2, 1, 1, P.white);
    }
  }
  // hanging garlic/herbs
  for (const x of [cx - 34, cx - 16, cx + 24, cx + 36]) { rr(g, x, 42, 1, 5, '#7a6b4a'); rr(g, x - 1, 47, 3, 3, '#c9b98b'); rr(g, x, 50, 1, 2, P.leafDark); }
  // shopkeeper witch behind counter
  drawKeeper(g, cx - 12, 66);

  // striped tent roof
  const topY = 14, botY = 43;
  for (let y = topY; y <= botY; y++) {
    const t = (y - topY) / (botY - topY);
    const half = Math.round(8 + t * 56);
    const lx = cx - half, w = half * 2;
    rr(g, lx - 1, y, w + 2, 1, P.ink);
    for (let x = 0; x < w - 2; x++) {
      const worldX = lx + 1 + x;
      // stripes fan slightly from centre
      const fan = Math.round(Math.sin((worldX - cx) * 0.085) * (1 - t) * 5);
      const stripe = Math.floor((worldX - cx + 100 + fan) / 11) % 2;
      rr(g, lx + 1 + x, y, 1, 1, stripe ? '#e87925' : '#3a1f61');
      if (t > 0.15 && (y - topY) % 9 === 0 && (x + (stripe ? 5 : 0)) % 11 === 0) rr(g, lx + 1 + x, y, 1, 1, '#2a1448');
      if (t > 0.7 && !stripe && x < 12) rr(g, lx + 1 + x, y, 1, 1, '#5e3b92');
    }
  }
  rr(g, cx - 9, topY - 2, 18, 3, P.ink); rr(g, cx - 7, topY - 1, 14, 1, P.gold); rr(g, cx, topY - 6, 2, 5, P.ink); rr(g, cx, topY - 6, 2, 2, P.gold);
  // scalloped valance
  for (let x = cx - 64; x < cx + 64; x += 11) {
    const stripe = Math.floor((x + 120 - cx) / 11) % 2;
    const col = stripe ? '#e87925' : '#3a1f61';
    rr(g, x, botY + 1, 11, 2, P.ink); rr(g, x + 1, botY + 1, 9, 2, col);
    oval(g, x + 5, botY + 3, 4, 3, P.ink); oval(g, x + 5, botY + 2, 3, 2, col);
  }

  // sign with tiny pixel letters
  rr(g, cx - 40, 4, 82, 20, P.ink); rr(g, cx - 38, 6, 78, 16, '#2a183f'); rr(g, cx - 36, 8, 74, 12, '#3b2258');
  rr(g, cx - 38, 6, 78, 1, '#8a5bb8'); rr(g, cx - 38, 21, 78, 1, '#150b26');
  for (const sx of [cx - 36, cx + 34]) { rr(g, sx, 0, 2, 6, '#6b4a35'); rr(g, sx, 0, 1, 6, P.bone); }
  miniText(g, 'ODDITIES', cx - 34, 9, P.gold, 2);
  rr(g, cx - 42, 8, 5, 2, P.pumpkin); rr(g, cx - 41, 7, 2, 1, P.pumpkin); rr(g, cx + 35, 8, 5, 2, P.pumpkin); rr(g, cx + 37, 7, 2, 1, P.pumpkin);

  // support posts
  for (const px of [cx - 54, cx + 50]) {
    rr(g, px, 50, 5, 46, P.ink); rr(g, px + 1, 50, 3, 46, '#4b2e3d'); rr(g, px + 1, 50, 1, 22, '#73505a');
    rr(g, px - 1, 48, 7, 3, '#2a183f');
  }
  // counter
  rr(g, cx - 52, 82, 104, 5, P.ink); rr(g, cx - 51, 82, 102, 3, '#7b4c3d'); rr(g, cx - 51, 82, 102, 1, '#a16d51');
  rr(g, cx - 50, 87, 100, 12, P.ink);
  for (let x = cx - 48; x < cx + 48; x += 16) {
    rr(g, x, 87, 15, 10, (x / 16 | 0) % 2 ? '#553043' : '#4a293b'); rr(g, x, 87, 15, 1, '#6c4253');
    rr(g, x + 4, 91, 7, 2, '#38202f'); rr(g, x + 1, 96, 13, 1, '#2b1627');
  }
  rr(g, cx - 50, 88, 3, 11, '#2b183f'); rr(g, cx + 47, 88, 3, 11, '#2b183f');
  // wares on the counter: skull, jar, tiny pumpkin
  rr(g, cx + 26, 76, 8, 6, P.ink); rr(g, cx + 27, 77, 6, 4, P.bone); rr(g, cx + 28, 77, 2, 1, P.white);
  rr(g, cx + 27, 81, 6, 1, P.bone); rr(g, cx + 28, 79, 1, 1, P.ink); rr(g, cx + 31, 79, 1, 1, P.ink);
  rr(g, cx + 38, 74, 6, 8, P.ink); rr(g, cx + 39, 75, 4, 6, '#3f7049'); rr(g, cx + 39, 77, 4, 4, P.toxic); rr(g, cx + 40, 76, 1, 2, P.white); rr(g, cx + 39, 72, 4, 2, '#7a6b4a');
  drawPumpkin(g, cx + 17, 82, 8, { face: true });
  // little hanging lanterns under valance
  for (const lx of [cx - 53, cx + 53]) {
    rr(g, lx, 53, 1, 5, P.ink2); rr(g, lx - 3, 58, 8, 9, P.ink); rr(g, lx - 2, 59, 6, 7, '#ffb23e'); rr(g, lx - 1, 60, 2, 4, '#ffe391'); rr(g, lx - 3, 63, 8, 1, P.ink);
    rr(g, lx - 3, 66, 8, 2, P.ink); rr(g, lx - 1, 56, 4, 2, P.ink); rr(g, lx, 57, 2, 1, '#4b2e3d');
  }
  // cauldron on the left front
  const bx = cx - 51, byy = by - 1;
  oval(g, bx, byy - 1, 13, 3, 'rgba(8,4,20,.45)');
  oval(g, bx, byy - 8, 13, 11, P.ink); oval(g, bx, byy - 8, 11, 9, '#28203f'); oval(g, bx - 2, byy - 9, 8, 6, '#393054');
  rr(g, bx - 14, byy - 14, 28, 4, P.ink); rr(g, bx - 12, byy - 14, 24, 2, '#4a4168');
  oval(g, bx, byy - 15, 11, 3, P.ink); oval(g, bx, byy - 15, 9, 2, '#6fd84f'); oval(g, bx - 2, byy - 16, 5, 1, '#c7f76a');
  rr(g, bx - 8, byy - 19, 2, 2, '#b8f06b'); rr(g, bx + 4, byy - 20, 2, 2, '#8ce05a'); rr(g, bx + 1, byy - 17, 1, 1, '#e9ffb0');
  rr(g, bx - 13, byy - 4, 3, 3, P.ink); rr(g, bx + 10, byy - 4, 3, 3, P.ink);
  // tiny glowing mushroom beside cauldron
  rr(g, bx + 17, byy - 5, 1, 5, P.bone); rr(g, bx + 15, byy - 7, 5, 3, P.cyan); rr(g, bx + 16, byy - 8, 3, 1, '#d8fff6'); rr(g, bx + 17, byy - 6, 1, 1, P.white);
}

function drawKeeper(g, cx, cy) {
  // Madame Morrow, peeking over the counter. (cx,cy) ~ head centre
  rr(g, cx - 8, cy + 4, 16, 12, '#3a225c'); rr(g, cx - 6, cy + 3, 12, 2, P.pumpkin);
  // hair
  rr(g, cx - 8, cy - 2, 3, 9, '#d95a1d'); rr(g, cx + 5, cy - 2, 3, 9, '#d95a1d'); rr(g, cx - 9, cy + 3, 2, 6, '#ff8f24');
  // face
  rr(g, cx - 5, cy - 3, 10, 9, P.ink); rr(g, cx - 4, cy - 2, 8, 7, '#a6d67e'); rr(g, cx - 4, cy - 2, 8, 1, '#c5ea9d');
  rr(g, cx - 3, cy, 2, 2, P.ink); rr(g, cx + 1, cy, 2, 2, P.ink); rr(g, cx - 3, cy, 1, 1, P.gold); rr(g, cx + 1, cy, 1, 1, P.gold);
  rr(g, cx - 1, cy + 3, 2, 1, '#3e5a3a'); rr(g, cx + 3, cy + 2, 1, 2, P.ink2);
  // big hat
  rr(g, cx - 11, cy - 5, 22, 3, P.ink); rr(g, cx - 10, cy - 5, 20, 2, '#3a1f61'); rr(g, cx - 8, cy - 6, 16, 1, '#4c2a7b');
  rr(g, cx - 6, cy - 9, 12, 4, '#3a1f61'); rr(g, cx - 4, cy - 12, 8, 3, '#4c2a7b'); rr(g, cx - 1, cy - 14, 5, 2, '#5e3b92'); rr(g, cx + 3, cy - 15, 3, 2, '#5e3b92');
  rr(g, cx - 6, cy - 7, 12, 1, P.pumpkin); rr(g, cx - 1, cy - 8, 2, 2, P.gold);
}

function drawDeadTree(g, ax, ay, seed, big = 1) {
  const r = rng(seed);
  const cx = ax, by = ay;
  oval(g, cx, by - 1, 18 * big, 4, 'rgba(8,4,20,.35)');
  const segs = [];
  function grow(x, y, angle, len, thick, depth) {
    const nx = x + Math.cos(angle) * len, ny = y + Math.sin(angle) * len;
    segs.push({ x, y, nx, ny, thick });
    if (depth <= 0) return;
    const n = depth > 1 ? 2 : (r() > 0.35 ? 2 : 1);
    for (let i = 0; i < n; i++) {
      const spread = (i === 0 ? -1 : 1) * (0.35 + r() * 0.45) * (n === 1 ? 0.3 : 1);
      grow(nx, ny, angle + spread, len * (0.62 + r() * 0.16), Math.max(1, thick - 1), depth - 1);
    }
  }
  const lean = (r() - 0.5) * 0.22;
  grow(cx, by - 2, -Math.PI / 2 + lean, 24 * big, 5 * big > 6 ? 6 : 5, 4);
  // roots
  for (const d of [-1, 1]) {
    segs.push({ x: cx + d * 2, y: by - 4, nx: cx + d * (9 + r() * 4), ny: by - 1, thick: 3 });
  }
  for (const s of segs) pixelLine(g, s.x, s.y, s.nx, s.ny, s.thick + 2, P.ink);
  for (const s of segs) pixelLine(g, s.x, s.y - 1, s.nx, s.ny - 1, s.thick, P.barkDark);
  for (const s of segs) if (s.thick > 1) pixelLine(g, s.x - 1, s.y - 1, s.nx - 1, s.ny - 1, 1, '#6a4352');
  // hanging moss + dead leaves
  for (let i = 0; i < 9; i++) {
    const s = segs[2 + Math.floor(r() * (segs.length - 2))];
    if (!s) continue;
    const px = Math.round(s.nx + (r() - 0.5) * 8), py = Math.round(s.ny + (r() - 0.5) * 4);
    if (r() < 0.55) { const ll = 3 + Math.floor(r() * 6); rr(g, px, py, 1, ll, r() > 0.5 ? '#596b4e' : '#6e5a91'); }
    else { rr(g, px, py - 1, 2, 2, r() > 0.5 ? P.pumpkin : P.ember); rr(g, px + 1, py, 2, 1, P.rust); rr(g, px, py - 2, 1, 1, P.ink); }
  }
  // little carved pumpkin hanging from a low branch on some trees
  if (seed % 3 === 0) {
    const px = cx + 14 * big, py = by - 24 * big;
    rr(g, px, py - 3, 1, 5, P.ink); drawPumpkin(g, px, py + 4, 10, { face: true });
  }
}

function drawPine(g, ax, ay, height, seed) {
  const r = rng(seed);
  const cx = ax, by = ay;
  oval(g, cx, by - 1, 13, 3, 'rgba(8,4,20,.35)');
  rr(g, cx - 2, by - 12, 4, 12, P.ink); rr(g, cx - 1, by - 11, 2, 10, P.barkDark);
  const layers = 5;
  for (let k = 0; k < layers; k++) {
    const ly = by - 10 - k * (height / (layers + 1.3));
    const half = Math.round(16 - k * 2.4 + r() * 1.2);
    const lh = Math.round(height / 3.2);
    for (let yy = 0; yy < lh; yy++) {
      const hw = Math.round((yy / lh) * half) + 1;
      rr(g, cx - hw - 1, ly - yy, hw * 2 + 2, 1, P.ink);
      rr(g, cx - hw, ly - yy, hw * 2, 1, k % 2 ? '#1d4140' : '#183635');
      rr(g, cx - hw + 1, ly - yy, Math.max(1, Math.floor(hw * 0.55)), 1, k % 2 ? '#2a5950' : '#22494a');
      if (yy % 4 === 2) rr(g, cx + Math.floor(hw * 0.2), ly - yy, 2, 1, '#122b2d');
    }
  }
  // star/leaf tip
  rr(g, cx - 1, by - 10 - layers * (height / (layers + 1.3)) - 2, 2, 2, '#2a5950');
}

function drawTombstone(g, ax, ay, variant, seed) {
  const cx = ax, by = ay;
  oval(g, cx, by - 1, 11, 3, 'rgba(8,4,20,.4)');
  if (variant === 0) {
    // rounded slab
    rr(g, cx - 8, by - 19, 16, 19, P.ink);
    rr(g, cx - 7, by - 18, 14, 17, '#7c7494');
    rr(g, cx - 6, by - 22, 12, 4, P.ink); rr(g, cx - 5, by - 21, 10, 3, '#7c7494'); rr(g, cx - 4, by - 23, 8, 2, P.ink); rr(g, cx - 3, by - 22, 6, 1, '#7c7494');
    rr(g, cx - 6, by - 17, 2, 14, '#a79dc0'); rr(g, cx - 4, by - 20, 5, 1, '#c2b8d8');
    rr(g, cx + 3, by - 15, 3, 2, '#4e4767'); rr(g, cx + 2, by - 13, 1, 4, '#4e4767'); rr(g, cx - 2, by - 10, 4, 1, '#4e4767');
    miniText(g, 'RIP', cx - 4, by - 13, '#433c5e', 1);
    rr(g, cx - 6, by - 4, 4, 3, '#4c7a50'); rr(g, cx - 5, by - 5, 2, 1, '#6a9a56');
  } else if (variant === 1) {
    // cross
    rr(g, cx - 3, by - 25, 6, 25, P.ink); rr(g, cx - 2, by - 24, 4, 23, '#7c7494'); rr(g, cx - 2, by - 24, 1, 18, '#a79dc0');
    rr(g, cx - 9, by - 20, 18, 6, P.ink); rr(g, cx - 8, by - 19, 16, 4, '#7c7494'); rr(g, cx - 8, by - 19, 16, 1, '#a79dc0');
    rr(g, cx + 5, by - 12, 3, 2, '#4e4767'); rr(g, cx - 1, by - 16, 1, 5, '#433c5e'); rr(g, cx + 3, by - 18, 2, 3, '#4c7a50');
  } else {
    // obelisk
    rr(g, cx - 7, by - 5, 14, 5, P.ink); rr(g, cx - 6, by - 5, 12, 4, '#696180'); rr(g, cx - 6, by - 5, 12, 1, '#9b91b5');
    rr(g, cx - 5, by - 23, 10, 19, P.ink); rr(g, cx - 4, by - 22, 8, 17, '#7c7494'); rr(g, cx - 4, by - 22, 2, 16, '#a79dc0');
    rr(g, cx - 3, by - 26, 6, 4, P.ink); rr(g, cx - 2, by - 25, 4, 4, '#8f86a8'); rr(g, cx + 1, by - 19, 2, 3, '#4e4767');
    miniText(g, 'X', cx - 1, by - 16, '#433c5e', 1);
  }
  // candle stub with flame
  const sx = (seed % 2 ? 1 : -1) * 11;
  rr(g, cx + sx - 1, by - 5, 3, 5, '#d8c8ac'); rr(g, cx + sx - 1, by - 6, 3, 1, P.ink); rr(g, cx + sx, by - 9, 1, 3, P.gold); rr(g, cx + sx, by - 10, 1, 1, '#fff1b0');
}

function drawScarecrow(g, ax, ay) {
  const cx = ax, by = ay;
  oval(g, cx, by - 1, 10, 3, 'rgba(8,4,20,.4)');
  // pole
  rr(g, cx - 2, by - 38, 4, 38, P.ink); rr(g, cx - 1, by - 37, 2, 36, '#5b3a3b'); rr(g, cx - 1, by - 37, 1, 14, '#82575a');
  // crossbar
  rr(g, cx - 22, by - 34, 44, 5, P.ink); rr(g, cx - 21, by - 33, 42, 3, '#5b3a3b'); rr(g, cx - 21, by - 33, 42, 1, '#82575a');
  // tattered cloak
  for (let i = 0; i < 19; i++) {
    const y = by - 34 + i, half = 9 + Math.floor(i * 0.55) + (i % 4 === 3 ? 2 : 0);
    rr(g, cx - half - 1, y, half * 2 + 2, 1, P.ink);
    rr(g, cx - half, y, half * 2, 1, i < 3 ? '#6b4595' : (i > 12 ? '#3a245c' : '#4b2d6e'));
    if (i === 4) { rr(g, cx - 5, y, 3, 3, P.ember); rr(g, cx + 4, y + 1, 2, 2, '#7e5aa8'); }
    if (i % 3 === 0) rr(g, cx - half, y, 3, 1, '#6b4595');
  }
  // ragged hem
  for (let i = -12; i <= 12; i += 4) { rr(g, cx + i, by - 16, 3, 3 + ((i + 12) % 3), i % 8 === 0 ? P.ink : '#33204f'); }
  // straw hands
  for (const s of [-1, 1]) {
    rr(g, cx + s * 23, by - 34, 4, 3, P.gold); rr(g, cx + s * 26, by - 36, 2, 2, '#ffe07a'); rr(g, cx + s * 26, by - 31, 2, 2, P.amber);
    // tattered sleeves
    rr(g, cx + s * 16, by - 37, 8, 7, P.ink); rr(g, cx + s * 17, by - 36, 6, 5, '#4b2d6e'); rr(g, cx + s * 22, by - 33, 3, 2, P.ink);
  }
  // pumpkin head
  drawPumpkin(g, cx, by - 39, 20, { face: true });
  // tattered hat
  rr(g, cx - 12, by - 53, 24, 3, P.ink); rr(g, cx - 11, by - 53, 22, 2, '#3a1f61'); rr(g, cx - 9, by - 52, 18, 1, '#5b3690');
  rr(g, cx - 6, by - 58, 12, 5, P.ink); rr(g, cx - 5, by - 57, 10, 4, '#41256b'); rr(g, cx - 2, by - 61, 7, 4, '#5b3690'); rr(g, cx + 4, by - 62, 4, 2, '#6f46a8');
  // crow on the crossbar
  const kx = cx + 18, ky = by - 35;
  rr(g, kx, ky - 5, 6, 5, P.ink); rr(g, kx + 1, ky - 7, 4, 3, P.ink); rr(g, kx + 4, ky - 5, 2, 1, P.gold); rr(g, kx + 1, ky - 6, 1, 1, '#f7ecd4'); rr(g, kx - 2, ky - 2, 3, 2, P.ink); rr(g, kx + 1, ky - 3, 1, 1, '#3b2a57');
}

function drawLanternPost(g, ax, ay) {
  const cx = ax, by = ay;
  oval(g, cx, by - 1, 6, 2, 'rgba(8,4,20,.4)');
  rr(g, cx - 2, by - 30, 4, 30, P.ink); rr(g, cx - 1, by - 29, 2, 28, '#4b2e3d'); rr(g, cx - 1, by - 28, 1, 24, '#77515a');
  rr(g, cx - 2, by - 33, 5, 4, P.ink); rr(g, cx - 1, by - 32, 3, 2, '#6b6384');
  rr(g, cx + 1, by - 31, 8, 2, P.ink); rr(g, cx + 1, by - 30, 8, 1, '#4b2e3d'); rr(g, cx + 7, by - 30, 1, 5, P.ink2);
  rr(g, cx + 3, by - 25, 10, 12, P.ink); rr(g, cx + 4, by - 24, 8, 10, '#ffb23e'); rr(g, cx + 5, by - 23, 3, 6, '#ffe38a');
  rr(g, cx + 7, by - 25, 2, 12, '#3a1e2c'); rr(g, cx + 4, by - 19, 8, 1, '#3a1e2c'); rr(g, cx + 4, by - 27, 8, 2, P.ink); rr(g, cx + 6, by - 29, 4, 2, '#4b2e3d');
  rr(g, cx + 4, by - 13, 8, 2, P.ink); rr(g, cx + 2, by - 11, 12, 2, P.ink); rr(g, cx + 5, by - 12, 6, 1, '#3f2a45');
}

// ---------------- Assemble world props ----------------
export function buildProps() {
  const props = [], lights = [];
  const push = (p) => props.push(p);

  // static tree defs: [x, baseY, kind, seed, scale]
  const treeDefs = [
    [10, 54, 'pine', 11, 1], [25, 60, 'pine', 12, 1], [128, 48, 'pine', 13, 0.9], [148, 42, 'dead', 14, 0.8],
    [180, 46, 'pine', 15, 0.95], [232, 44, 'dead', 16, 1], [260, 42, 'pine', 17, 0.8], [322, 46, 'dead', 18, 0.85],
    [438, 62, 'pine', 19, 1.05], [442, 104, 'dead', 20, 0.9], [8, 100, 'dead', 21, 1.0], [6, 144, 'pine', 22, 1.1],
    [8, 248, 'pine', 23, 1.1], [26, 260, 'dead', 24, 0.82], [82, 264, 'pine', 25, 0.92], [120, 250, 'dead', 26, 0.95],
    [156, 262, 'pine', 27, 1.0], [174, 252, 'dead', 28, 0.8], [260, 262, 'dead', 29, 0.9], [278, 254, 'pine', 30, 0.95],
    [318, 264, 'pine', 31, 1.05], [440, 196, 'dead', 32, 1.05], [436, 258, 'pine', 33, 1.0],
    [122, 84, 'dead', 35, 0.7], [446, 146, 'pine', 36, 0.9], [0, 200, 'dead', 37, 0.77]
  ];
  const extraSolids = [];
  for (const [x, y, kind, seed, sc] of treeDefs) {
    if (kind === 'pine') {
      const h = Math.round(46 * sc), top = Math.round(24 * sc);
      push(makeProp(x, y, 64, h + 28, 32, h + 20, (g, ax, ay) => drawPine(g, ax, ay, h, seed)));
      if (y > 80 && x > 14 && x < WORLD_W - 14) extraSolids.push({ x: x - 5, y: y - 7, w: 10, h: 7 });
    } else {
      const h = Math.round(58 * sc), top = Math.round(28 * sc), side = Math.round(42 * sc);
      push(makeProp(x, y, side * 2 + 24, h + top, side + 12, h + top - 4, (g, ax, ay) => drawDeadTree(g, ax, ay, seed, sc)));
      if (y > 70 && y < WORLD_H - 8 && x > 12 && x < WORLD_W - 12) extraSolids.push({ x: x - 5, y: y - 7, w: 10, h: 7 });
    }
  }
  // horizon pines extra (not solid)
  for (const [x, y, sc, seed] of [[70, 50, 0.8, 51], [206, 42, 0.7, 52], [352, 36, 0.75, 53], [408, 42, 0.7, 54], [96, 42, 0.7, 55]]) {
    const h = Math.round(38 * sc);
    push(makeProp(x, y, 48, h + 24, 24, h + 18, (g, ax, ay) => drawPine(g, ax, ay, h, seed)));
  }

  // House & shop
  push(makeProp(DOOR.x, DOOR.y, 132, 108, 66, 100, drawHouse));
  push(makeProp(SHOP_DOOR.x, SHOP_DOOR.y, 144, 108, 72, 100, drawShop));
  lights.push({ x: 44, y: 68, color: '255,186,80', r: 25, a: 0.36 }, { x: 100, y: 68, color: '255,186,80', r: 25, a: 0.36 },
    { x: 72, y: 36, color: '255,196,96', r: 19, a: 0.28 }, { x: 72, y: 80, color: '255,170,64', r: 15, a: 0.22 });
  lights.push({ x: 331, y: 58, color: '255,176,64', r: 27, a: 0.4 }, { x: 437, y: 58, color: '255,176,64', r: 27, a: 0.4 },
    { x: 333, y: 87, color: '120,232,92', r: 26, a: 0.34 }, { x: 384, y: 66, color: '255,190,90', r: 22, a: 0.22 });

  // scarecrow
  push(makeProp(SCARECROW.x, SCARECROW.y, 80, 74, 40, 66, drawScarecrow));
  extraSolids.push({ x: SCARECROW.x - 5, y: SCARECROW.y - 8, w: 10, h: 8 });
  lights.push({ x: SCARECROW.x - 4, y: SCARECROW.y - 38, color: '255,196,84', r: 13, a: 0.35 }, { x: SCARECROW.x + 4, y: SCARECROW.y - 38, color: '255,196,84', r: 13, a: 0.35 });

  // tombstones
  const tombs = [[344, 206, 0, 1], [378, 198, 1, 2], [410, 212, 2, 3], [358, 246, 0, 4], [394, 250, 1, 5], [424, 246, 2, 6]];
  for (const [x, y, v, seed] of tombs) {
    push(makeProp(x, y, 36, 40, 18, 34, (g, ax, ay) => drawTombstone(g, ax, ay, v, seed)));
    extraSolids.push({ x: x - 8, y: y - 9, w: 16, h: 9 });
  }
  lights.push({ x: 333, y: 232, color: '120,224,208', r: 24, a: 0.22 }, { x: 416, y: 252, color: '166,232,140', r: 24, a: 0.22 });

  // lantern posts
  for (const [x, y] of [[118, 108], [322, 110], [119, 232], [330, 234]]) {
    push(makeProp(x, y, 26, 42, 12, 36, drawLanternPost));
    lights.push({ x: x + 7, y: y - 21, color: '255,182,72', r: 32, a: 0.46, flicker: 0.07, speed: 3.1 });
  }

  // decorative pumpkins [x, baseY, size, face]
  const deco = [[94, 99, 12, true], [103, 100, 8, false], [34, 99, 8, false], [424, 100, 9, true], [413, 101, 6, false],
    [196, 220, 8, false], [240, 220, 7, true], [300, 158, 11, true], [328, 160, 8, false], [112, 222, 9, true],
    [334, 216, 10, true], [430, 222, 8, false], [198, 250, 7, true], [242, 254, 8, false], [132, 262, 9, true]];
  for (const [x, y, sz, face] of deco) {
    const pp = makeProp(x, y, 28, 26, 14, 22, (g, ax, ay) => { drawPumpkin(g, ax, ay - 2, sz, { face }); });
    push(pp);
    lights.push({ x, y: y - sz * 0.45, color: face ? '255,164,58' : '255,150,50', r: face ? 20 : 10, a: face ? 0.34 : 0.14 });
  }

  props.sort((a, b) => a.baseY - b.baseY);
  return { props, solids: extraSolids, lights };
}
