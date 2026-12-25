// Hollow Harvest — pixel art toolkit and character/crop sprites.
export const P = {
  ink: '#140c24', ink2: '#201435', night: '#170e30', deep: '#28184a', purple: '#41256b',
  plum: '#5e378a', violet: '#8451b3', lilac: '#b58ad9', mist: '#dcc4ee', bone: '#f7ecd4', white: '#fff8e8',
  pumpkin: '#ff8f24', pumpkinHi: '#ffb347', ember: '#e5561e', rust: '#b2371c', maroon: '#7e2530',
  gold: '#ffd15c', amber: '#ffb23e', toxic: '#a8e85a', leaf: '#6a9a4f', leafDark: '#3e6b45',
  moss: '#2f5146', pine: '#16302f', teal: '#2f8f8c', lagoon: '#1a5c68', water: '#0f3d50', cyan: '#7ce4d4',
  brown: '#7b4d30', bark: '#51322d', barkDark: '#2f1d2a', soil: '#4b303e', soilHi: '#644450',
  soilDark: '#321d2e', gray: '#7e7198', stone: '#aba0c0', stoneHi: '#d7cbe4', skin: '#f7d6ad',
  skinShade: '#d99c7c', hair: '#2b183d', grass: '#29483f', grassHi: '#365d50', grassDark: '#1f3a35'
};

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  return c;
}

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;

export function rr(g, x, y, w, h, c) {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function disc(g, cx, cy, r, c) {
  g.fillStyle = c;
  cx = Math.round(cx); cy = Math.round(cy);
  for (let dy = -r; dy <= r; dy++) {
    const half = Math.floor(Math.sqrt(r * r - dy * dy));
    g.fillRect(cx - half, cy + dy, half * 2 + 1, 1);
  }
}

export function oval(g, cx, cy, rx, ry, c) {
  g.fillStyle = c;
  cx = Math.round(cx); cy = Math.round(cy);
  for (let dy = -ry; dy <= ry; dy++) {
    const half = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry))));
    g.fillRect(cx - half, cy + dy, half * 2 + 1, 1);
  }
}

export function pixelLine(g, x0, y0, x1, y1, thick, color) {
  g.fillStyle = color;
  const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx - dy, x = Math.round(x0), y = Math.round(y0);
  const off = -Math.floor(thick / 2);
  for (let i = 0; i < 200; i++) {
    g.fillRect(x + off, y + off, thick, thick);
    if (x === Math.round(x1) && y === Math.round(y1)) break;
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x += sx; }
    if (e2 < dx) { err += dx; y += sy; }
  }
}

// Tiny 3x5 pixel font for signs and inscriptions.
const MINI = {
  A: ['010', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'], C: ['011', '100', '100', '100', '011'],
  D: ['110', '101', '101', '101', '110'], E: ['111', '100', '110', '100', '111'], F: ['111', '100', '110', '100', '100'],
  G: ['011', '100', '101', '101', '011'], H: ['101', '101', '111', '101', '101'], I: ['111', '010', '010', '010', '111'],
  J: ['001', '001', '001', '101', '010'], K: ['101', '101', '110', '101', '101'], L: ['100', '100', '100', '100', '111'],
  M: ['101', '111', '111', '101', '101'], N: ['110', '101', '101', '101', '101'], O: ['010', '101', '101', '101', '010'],
  P: ['110', '101', '110', '100', '100'], Q: ['010', '101', '101', '110', '011'], R: ['110', '101', '110', '101', '101'],
  S: ['011', '100', '010', '001', '110'], T: ['111', '010', '010', '010', '010'], U: ['101', '101', '101', '101', '111'],
  V: ['101', '101', '101', '101', '010'], W: ['101', '101', '111', '111', '101'], X: ['101', '101', '010', '101', '101'],
  Y: ['101', '101', '010', '010', '010'], Z: ['111', '001', '010', '100', '111'],
  '0': ['111', '101', '101', '101', '111'], '1': ['010', '110', '010', '010', '111'], '2': ['110', '001', '010', '100', '111'],
  '3': ['110', '001', '010', '001', '110'], '4': ['101', '101', '111', '001', '001'], '5': ['111', '100', '110', '001', '110'],
  '6': ['011', '100', '111', '101', '111'], '7': ['111', '001', '010', '010', '010'], '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '110'], ' ': ['000', '000', '000', '000', '000'], '!': ['010', '010', '010', '000', '010'],
  '+': ['000', '010', '111', '010', '000'], '-': ['000', '000', '111', '000', '000'], '.': ['000', '000', '000', '000', '010'],
  "'": ['010', '010', '000', '000', '000'], ':': ['000', '010', '000', '010', '000']
};

export function miniText(g, text, x, y, color, scale = 1) {
  g.fillStyle = color;
  let cx = Math.round(x);
  for (const ch of String(text).toUpperCase()) {
    const pat = MINI[ch] || MINI[' '];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) {
      if (pat[r][c] === '1') g.fillRect(cx + c * scale, Math.round(y) + r * scale, scale, scale);
    }
    cx += 4 * scale;
  }
  return cx;
}

// ---------- Player: a tiny witch-hatted farmer ----------
// x,y = feet centre in world pixels. facing: down/up/left/right.
export function drawPlayer(g, x, y, facing, moving, phase, t = 0) {
  const fx = Math.round(x), fy = Math.round(y);
  const bob = moving ? (Math.sin(phase * 2) > 0 ? 0 : 1) : (Math.sin(t * 2.2) > 0.7 ? 1 : 0);
  const legA = moving ? Math.round(Math.sin(phase) * 2) : 0;
  const legB = moving ? -legA : 0;
  const side = facing === 'left' || facing === 'right';
  const dir = facing === 'left' ? -1 : 1;

  // shadow
  oval(g, fx, fy, 7, 2, 'rgba(8,4,20,.38)');

  g.save();
  g.translate(fx, fy);
  if (facing === 'left') g.scale(-1, 1);

  const top = -24 + bob;
  const legY = -6;
  // legs & boots
  if (side) {
    rr(g, -4, legY + Math.min(0, legA), 3, 4, P.deep);
    rr(g, 1, legY + Math.max(0, legB), 3, 4, P.deep);
    rr(g, -5 + Math.min(0, legA), -2 + Math.min(0, legA), 5, 2, P.bark);
    rr(g, 0 + Math.max(0, legB), -2 + Math.max(0, legB), 5, 2, P.bark);
    rr(g, -4 + Math.min(0, legA), -2 + Math.min(0, legA), 2, 1, P.barkDark);
  } else {
    rr(g, -5, legY - Math.max(0, legA), 4, 5, P.deep);
    rr(g, 1, legY - Math.max(0, legB), 4, 5, P.deep);
    rr(g, -5, -2 - Math.max(0, legA), 4, 2, P.bark);
    rr(g, 1, -2 - Math.max(0, legB), 4, 2, P.bark);
    rr(g, -5, -1 - Math.max(0, legA), 2, 1, P.ink);
    rr(g, 3, -1 - Math.max(0, legB), 2, 1, P.ink);
  }

  // torso / cardigan
  const ty = top + 12;
  rr(g, -5, ty, 10, 7, P.plum);
  rr(g, -5, ty, 10, 1, P.ink);
  rr(g, -5, ty + 1, 2, 6, P.deep);
  rr(g, 3, ty + 1, 2, 6, P.deep);
  if (side) {
    rr(g, 0, ty + 1, 4, 6, P.plum);
    rr(g, -1, ty + 5, 6, 2, P.pumpkin); // satchel belt
    rr(g, 2, ty + 6, 4, 4, P.pumpkin);
    rr(g, 3, ty + 7, 2, 1, P.ink);
  } else {
    // shirt collar + orange scarf
    rr(g, -2, ty + 1, 4, 5, P.bone);
    rr(g, -5, ty + 1, 10, 2, P.pumpkin);
    rr(g, -5, ty + 2, 10, 1, P.gold);
    rr(g, facing === 'down' ? 3 : -5, ty + 3, 2, 4, P.ember);
    // buttons
    if (facing === 'down') { rr(g, -1, ty + 4, 1, 1, P.gold); rr(g, -1, ty + 6, 1, 1, P.gold); }
  }

  // arms
  const swing = moving ? Math.round(Math.sin(phase) * 2) : 0;
  if (side) {
    rr(g, -1 + swing, ty + 2, 3, 5, P.plum);
    rr(g, -1 + swing, ty + 7, 3, 2, P.skin);
    rr(g, -3 - swing, ty + 2, 2, 5, P.deep);
    rr(g, -3 - swing, ty + 7, 2, 2, P.skinShade);
  } else {
    rr(g, -7, ty + 2 + swing, 2, 5, P.deep);
    rr(g, 5, ty + 2 - swing, 2, 5, P.deep);
    rr(g, -7, ty + 7 + swing, 2, 2, P.skin);
    rr(g, 5, ty + 7 - swing, 2, 2, P.skin);
  }

  // head
  const hy = top + 5;
  if (facing === 'up') {
    rr(g, -4, hy, 8, 7, P.hair);
    rr(g, -4, hy + 4, 8, 3, P.skinShade);
    rr(g, -3, hy, 6, 1, P.plum);
  } else if (side) {
    rr(g, -4, hy, 8, 7, P.hair);
    rr(g, 0, hy + 2, 4, 5, P.skin);
    rr(g, 1, hy + 4, 1, 2, P.ink); // eye
    rr(g, 3, hy + 6, 1, 1, P.skinShade);
    rr(g, 1, hy + 6, 2, 1, '#c96b62');
  } else {
    rr(g, -4, hy, 8, 7, P.skin);
    rr(g, -4, hy, 8, 2, P.hair);
    rr(g, -4, hy + 1, 2, 4, P.hair);
    rr(g, 3, hy + 1, 1, 3, P.hair);
    rr(g, -3, hy + 3, 1, 2, P.ink); // eyes
    rr(g, 2, hy + 3, 1, 2, P.ink);
    rr(g, -4, hy + 5, 1, 1, P.skinShade);
    rr(g, 3, hy + 5, 1, 1, P.skinShade);
    rr(g, -1, hy + 5, 2, 1, '#b55a60');
  }

  // crooked witch hat
  const hatY = top - 1;
  rr(g, -6, hatY + 4, 12, 2, P.ink);
  rr(g, -6, hatY + 4, 12, 1, P.plum);
  rr(g, -5, hatY + 3, 10, 2, P.purple);
  rr(g, -4, hatY + 2, 8, 2, P.purple);
  rr(g, -3, hatY + 1, 6, 2, P.plum);
  rr(g, -2, hatY, 5, 2, P.plum);
  // bent tip
  rr(g, 2, hatY - 1, 3, 1, P.violet);
  rr(g, 4, hatY - 2, 2, 2, P.violet);
  // band + buckle
  rr(g, -4, hatY + 3, 8, 1, P.pumpkin);
  rr(g, -1, hatY + 3, 2, 1, P.gold);
  rr(g, -3, hatY + 2, 2, 1, P.violet);
  rr(g, 0, hatY + 1, 2, 1, P.violet);

  g.restore();
}

// ---------- Pumpkins ----------
export function drawPumpkin(g, cx, baseY, w, opts = {}) {
  const h = Math.max(6, Math.round(w * 0.76));
  const x = Math.round(cx - w / 2), y = Math.round(baseY - h);
  const face = opts.face !== false;
  // stem
  rr(g, cx - 1, y - 3, 2, 4, P.leafDark);
  rr(g, cx, y - 4, 2, 2, P.leaf);
  rr(g, cx + 1, y - 4, 2, 1, P.leafDark);
  // dark rim, then rows of orange
  oval(g, cx, baseY - h / 2, Math.ceil(w / 2) + 1, Math.ceil(h / 2) + 1, P.ink);
  oval(g, cx, baseY - h / 2, w / 2, h / 2, P.pumpkin);
  // bottom shade
  g.save();
  g.beginPath();
  g.rect(x, y + Math.round(h * 0.66), w, h); g.clip();
  oval(g, cx, baseY - h / 2, w / 2, h / 2, P.ember);
  g.restore();
  // ribs
  g.fillStyle = '#d95a1d';
  const rib = Math.max(2, Math.round(w * 0.22));
  g.fillRect(cx - rib, y + 1, 1, h - 2);
  g.fillRect(cx + rib - 1, y + 1, 1, h - 2);
  g.fillStyle = P.pumpkinHi;
  const hi = Math.max(1, Math.round(w * 0.12));
  g.fillRect(cx - rib - hi, y + 2, 1, Math.max(2, Math.round(h * 0.35)));
  g.fillRect(cx - 1, y + 1, 1, Math.max(2, Math.round(h * 0.25)));
  if (face) {
    const eyeC = '#ffe36e';
    if (w >= 8) {
      // triangular eyes + zigzag grin
      const ey = y + Math.round(h * 0.38);
      rr(g, cx - Math.round(w * 0.28), ey, Math.max(1, Math.round(w * 0.14)), 1, eyeC);
      rr(g, cx - Math.round(w * 0.28) + 1, ey + 1, Math.max(1, Math.round(w * 0.1)), 1, eyeC);
      rr(g, cx + Math.round(w * 0.14), ey, Math.max(1, Math.round(w * 0.14)), 1, eyeC);
      rr(g, cx + Math.round(w * 0.16), ey + 1, Math.max(1, Math.round(w * 0.1)), 1, eyeC);
      const my = y + Math.round(h * 0.64);
      const mw = Math.max(3, Math.round(w * 0.42));
      for (let i = 0; i < mw; i++) {
        if (i % 2 === 0) rr(g, cx - Math.floor(mw / 2) + i, my, 1, 1, eyeC);
        else rr(g, cx - Math.floor(mw / 2) + i, my + 1, 1, 1, eyeC);
      }
    }
  }
}

// ---------- Crops ----------
export const CROP_DEFS = {
  pumpkin: { name: 'Pumpkin', seedName: 'Pumpkin Seeds', cost: 5, sell: 22, maxStage: 2, colors: ['#7fae4e', '#ff8f24'] },
  candy: { name: 'Candy Corn', seedName: 'Candy Corn Seeds', cost: 10, sell: 38, maxStage: 3, colors: ['#8bc45a', '#ffd15c'] },
  ghost: { name: 'Ghost Bloom', seedName: 'Ghost Bloom Seeds', cost: 16, sell: 65, maxStage: 4, colors: ['#8fd6c0', '#d9f4f0'] }
};

function sprout(g, cx, by, leaves, color) {
  rr(g, cx, by - 3, 1, 3, P.leafDark);
  rr(g, cx - 2, by - 4, 2, 1, P.leaf);
  if (leaves > 1) rr(g, cx + 1, by - 5, 2, 1, P.leaf);
  if (leaves > 2) rr(g, cx - 3, by - 3, 2, 1, color || P.leafDark);
}

export function drawCrop(g, type, stage, tx, ty, t, mature) {
  const def = CROP_DEFS[type];
  const x = tx * 16, y = ty * 16;
  const cx = x + 8, by = y + 15;
  const sway = mature && type === 'ghost' ? Math.round(Math.sin(t * 2.2)) : 0;
  if (type === 'pumpkin') {
    if (stage === 0) { sprout(g, cx, by, 1); }
    else if (stage === 1) {
      // leafy vine
      rr(g, cx - 3, by - 5, 2, 2, P.leaf); rr(g, cx - 1, by - 4, 2, 2, P.leafDark);
      rr(g, cx + 1, by - 6, 2, 2, P.leaf); rr(g, cx + 3, by - 4, 2, 2, '#7fae4e');
      rr(g, cx, by - 1, 1, 1, '#d4b04a'); rr(g, cx - 4, by - 2, 1, 1, P.leafDark);
    } else {
      // big carved pumpkin + vine
      rr(g, x + 1, by - 4, 3, 2, P.leaf); rr(g, x + 2, by - 2, 2, 1, P.leafDark);
      rr(g, x + 12, by - 5, 3, 2, '#7fae4e'); rr(g, x + 13, by - 3, 2, 1, P.leafDark);
      drawPumpkin(g, cx, by + 1, 13, { face: true });
    }
  } else if (type === 'candy') {
    if (stage === 0) { sprout(g, cx, by, 1); }
    else if (stage === 1) {
      for (let i = 0; i < 6; i++) rr(g, cx - 1 + (i > 3 ? 1 : 0), by - i, 2, 1, '#3f7049');
      rr(g, cx - 4, by - 5, 3, 2, P.leaf); rr(g, cx + 2, by - 6, 3, 2, '#8bc45a');
      rr(g, cx - 1, by - 7, 2, 1, '#8bc45a');
    } else if (stage === 2) {
      for (let i = 0; i < 9; i++) rr(g, cx - 1 + (i > 6 ? 1 : 0), by - i, 2, 1, '#3f7049');
      rr(g, cx - 5, by - 6, 3, 2, P.leaf); rr(g, cx + 3, by - 8, 3, 2, '#8bc45a');
      rr(g, cx - 4, by - 10, 3, 2, P.leaf); rr(g, cx + 2, by - 11, 2, 1, P.gold);
      rr(g, cx - 1, by - 11, 2, 1, P.gold);
    } else {
      // stalk with three candy-corn cobs
      for (let i = 0; i < 11; i++) rr(g, cx - 1 + (i > 7 ? 1 : 0), by - i, 2, 1, '#3f7049');
      rr(g, cx - 5, by - 5, 3, 2, P.leaf); rr(g, cx + 3, by - 7, 3, 2, '#8bc45a');
      rr(g, cx - 6, by - 9, 3, 2, '#8bc45a'); rr(g, cx + 4, by - 11, 2, 2, P.leaf);
      const cob = (px, py) => {
        g.fillStyle = P.ink; g.fillRect(px - 1, py - 1, 5, 7);
        rr(g, px, py, 3, 2, P.bone); rr(g, px, py + 2, 3, 2, P.pumpkin); rr(g, px, py + 4, 3, 1, P.gold);
        rr(g, px, py, 1, 1, P.white);
      };
      cob(cx - 7, by - 13); cob(cx + 4, by - 10); cob(cx - 1, by - 9);
    }
  } else if (type === 'ghost') {
    const pale = '#9fdfcd';
    if (stage === 0) { sprout(g, cx, by, 1, pale); rr(g, cx - 1, by - 4, 1, 1, pale); }
    else if (stage === 1) {
      rr(g, cx, by - 4, 1, 4, '#4f8a7c'); rr(g, cx - 3, by - 5, 3, 2, pale); rr(g, cx + 1, by - 6, 3, 2, '#79c7b7');
    } else if (stage === 2) {
      rr(g, cx, by - 6, 1, 6, '#4f8a7c'); rr(g, cx - 4, by - 7, 4, 2, pale); rr(g, cx + 1, by - 8, 4, 2, '#79c7b7');
      rr(g, cx - 2, by - 10, 3, 3, '#c7ebe2'); rr(g, cx - 1, by - 11, 2, 1, '#e6fbf5');
    } else if (stage === 3) {
      rr(g, cx, by - 8, 1, 8, '#4f8a7c'); rr(g, cx - 5, by - 6, 4, 2, pale); rr(g, cx + 2, by - 9, 4, 2, '#79c7b7');
      rr(g, cx - 5, by - 11, 4, 2, '#79c7b7'); rr(g, cx - 2, by - 13, 4, 4, '#c7ebe2'); rr(g, cx - 1, by - 14, 2, 2, '#e6fbf5');
    } else {
      // ghostly bloom
      const gy = by - 12 + sway;
      rr(g, cx, by - 5, 1, 5, '#4f8a7c'); rr(g, cx - 5, by - 4, 4, 2, pale); rr(g, cx + 2, by - 6, 4, 2, '#79c7b7');
      // little ghost body
      g.fillStyle = P.ink;
      g.fillRect(cx - 5, gy - 4, 10, 1); g.fillRect(cx - 6, gy - 3, 12, 8); g.fillRect(cx - 5, gy + 5, 3, 2);
      g.fillRect(cx, gy + 5, 2, 2); g.fillRect(cx + 3, gy + 5, 3, 2);
      rr(g, cx - 4, gy - 4, 8, 1, '#f2fbf7'); rr(g, cx - 5, gy - 3, 10, 7, '#d9f4f0');
      rr(g, cx - 5, gy + 4, 2, 2, '#d9f4f0'); rr(g, cx - 1, gy + 4, 2, 2, '#d9f4f0'); rr(g, cx + 3, gy + 4, 2, 2, '#d9f4f0');
      rr(g, cx - 4, gy - 2, 2, 1, '#b7e3dc');
      // face holes
      rr(g, cx - 3, gy, 2, 2, '#2c3e63'); rr(g, cx + 1, gy, 2, 2, '#2c3e63');
      rr(g, cx - 1, gy + 3, 2, 1, '#2c3e63');
      // halo leaf/star
      rr(g, cx - 1, gy - 6, 2, 2, P.cyan); rr(g, cx - 2, gy - 5, 4, 1, P.cyan);
    }
  }
}

// A small preview icon for hotbars and HUDs (24x24 canvas drawn procedurally).
export function makeIconCanvas(kind, size = 24) {
  const c = makeCanvas(16, 16), g = c.getContext('2d');
  g.clearRect(0, 0, 16, 16);
  if (kind === 'hoe') {
    pixelLine(g, 3, 13, 10, 4, 2, P.ink); pixelLine(g, 3, 12, 9, 4, 1, P.brown);
    rr(g, 8, 2, 2, 2, P.ink); rr(g, 10, 2, 4, 2, P.ink); rr(g, 11, 4, 3, 1, P.ink);
    rr(g, 10, 3, 3, 1, P.stone); rr(g, 12, 5, 2, 1, P.stone); rr(g, 6, 11, 3, 1, P.bark);
  } else if (kind === 'can') {
    rr(g, 3, 6, 8, 7, P.ink); rr(g, 4, 7, 6, 5, P.teal); rr(g, 4, 7, 6, 1, P.cyan);
    rr(g, 10, 8, 4, 2, P.ink); rr(g, 13, 5, 2, 4, P.ink); rr(g, 11, 9, 3, 1, P.teal); rr(g, 14, 5, 1, 2, P.teal);
    rr(g, 5, 5, 4, 1, P.ink); rr(g, 6, 5, 2, 1, P.ink2);
    rr(g, 2, 9, 1, 3, P.teal); rr(g, 1, 7, 1, 2, P.ink2);
    // droplets
    rr(g, 14, 11, 1, 2, P.cyan); rr(g, 12, 13, 1, 1, P.cyan); rr(g, 15, 14, 1, 1, P.cyan);
  } else if (kind === 'pumpkin-seed') {
    drawSeedPouch(g, P.pumpkin, P.ember);
    rr(g, 10, 4, 3, 3, P.pumpkin); rr(g, 9, 5, 5, 3, P.pumpkin); rr(g, 10, 8, 3, 1, P.ember); rr(g, 11, 3, 1, 1, P.leafDark);
  } else if (kind === 'candy-seed') {
    drawSeedPouch(g, P.gold, P.amber);
    rr(g, 10, 3, 3, 1, P.bone); rr(g, 9, 4, 5, 2, P.pumpkin); rr(g, 10, 6, 3, 2, P.gold); rr(g, 11, 8, 1, 2, P.gold);
  } else if (kind === 'ghost-seed') {
    drawSeedPouch(g, P.cyan, P.teal);
    rr(g, 10, 4, 4, 1, '#e6fbf5'); rr(g, 9, 5, 6, 4, '#d9f4f0'); rr(g, 10, 9, 4, 2, '#d9f4f0');
    rr(g, 10, 6, 1, 1, '#2c3e63'); rr(g, 13, 6, 1, 1, '#2c3e63');
  } else if (kind === 'pumpkin') {
    // remove pouch backdrop by redrawing: fill transparent then big pumpkin
    g.clearRect(0, 0, 16, 16);
    drawPumpkin(g, 8, 15, 13, { face: true });
  } else if (kind === 'candy') {
    g.clearRect(0, 0, 16, 16);
    // candy corn: triangle-ish stack of bands
    rr(g, 1, 3, 1, 11, '#3f7049'); rr(g, 2, 6, 3, 2, P.leaf); rr(g, 11, 8, 3, 2, '#8bc45a');
    const cob = (px, py) => { rr(g, px, py, 5, 2, P.bone); rr(g, px, py + 2, 5, 3, P.pumpkin); rr(g, px + 1, py + 5, 3, 2, P.gold); rr(g, px, py, 5, 7, 'rgba(0,0,0,0)'); };
    // outlined cobs
    g.fillStyle = P.ink; g.fillRect(10, 2, 5, 9); g.fillRect(4, 8, 5, 7);
    cob(10, 3); cob(4, 9);
  } else if (kind === 'ghost') {
    g.clearRect(0, 0, 16, 16);
    rr(g, 7, 10, 2, 5, '#4f8a7c'); rr(g, 4, 12, 3, 2, '#9fdfcd'); rr(g, 9, 13, 3, 2, '#79c7b7');
    g.fillStyle = P.ink; g.fillRect(3, 2, 10, 9); rr(g, 4, 3, 8, 7, '#e6fbf5'); rr(g, 5, 3, 6, 1, P.white);
    rr(g, 4, 9, 2, 2, '#e6fbf5'); rr(g, 7, 9, 2, 2, '#e6fbf5'); rr(g, 10, 9, 2, 2, '#e6fbf5');
    rr(g, 5, 6, 2, 2, '#2c3e63'); rr(g, 9, 6, 2, 2, '#2c3e63'); rr(g, 7, 8, 2, 1, '#2c3e63');
    rr(g, 7, 0, 2, 2, P.cyan); rr(g, 6, 1, 4, 1, P.cyan);
  } else if (kind === 'coin') {
    g.clearRect(0, 0, 16, 16);
    disc(g, 8, 8, 6, P.ink); disc(g, 8, 8, 5, P.gold); disc(g, 8, 8, 3, P.amber);
    rr(g, 7, 5, 2, 7, P.gold); rr(g, 6, 6, 4, 1, P.gold); rr(g, 6, 10, 4, 1, P.gold);
    rr(g, 5, 5, 2, 1, P.white); rr(g, 6, 4, 1, 1, P.white);
  } else if (kind === 'moon') {
    g.clearRect(0, 0, 16, 16);
    disc(g, 8, 8, 6, P.ink); disc(g, 8, 8, 5, P.gold); disc(g, 10, 7, 4, '#2a1a4a');
    rr(g, 5, 6, 1, 1, P.bone); rr(g, 4, 9, 1, 1, P.bone); rr(g, 6, 11, 1, 1, P.bone);
  } else if (kind === 'energy') {
    g.clearRect(0, 0, 16, 16);
    rr(g, 8, 1, 3, 4, P.ink); rr(g, 5, 5, 6, 3, P.ink); rr(g, 3, 7, 4, 4, P.ink); rr(g, 4, 11, 5, 4, P.ink);
    rr(g, 8, 2, 2, 3, P.toxic); rr(g, 6, 5, 4, 2, P.toxic); rr(g, 4, 7, 3, 3, P.toxic); rr(g, 5, 10, 3, 3, P.toxic);
    rr(g, 6, 6, 2, 2, P.white);
  } else if (kind === 'sound-on' || kind === 'sound-off') {
    g.clearRect(0, 0, 16, 16);
    rr(g, 2, 6, 3, 4, P.bone); rr(g, 5, 4, 2, 8, P.bone); rr(g, 7, 2, 2, 12, P.bone);
    if (kind === 'sound-on') { rr(g, 10, 5, 1, 6, P.gold); rr(g, 12, 3, 1, 10, P.gold); rr(g, 14, 6, 1, 4, P.gold); }
    else { pixelLine(g, 10, 5, 14, 11, 1, P.ember); pixelLine(g, 14, 5, 10, 11, 1, P.ember); }
  } else if (kind === 'help') {
    g.clearRect(0, 0, 16, 16);
    // drawn with CSS text; placeholder
  }
  // scale nearest to requested size
  const out = makeCanvas(size, size);
  const og = out.getContext('2d');
  og.imageSmoothingEnabled = false;
  og.drawImage(c, 0, 0, 16, 16, 0, 0, size, size);
  return out;
}

function drawSeedPouch(g, c1, c2) {
  // little paper seed bag
  rr(g, 3, 5, 8, 9, P.ink); rr(g, 4, 6, 6, 8, P.bone); rr(g, 5, 4, 4, 2, P.ink); rr(g, 5, 5, 4, 2, P.bone);
  rr(g, 5, 7, 4, 1, c1); rr(g, 5, 8, 4, 1, c2); rr(g, 6, 10, 2, 2, c2); rr(g, 4, 6, 1, 6, '#d8c7a8');
  rr(g, 5, 3, 4, 1, P.bark); rr(g, 6, 2, 2, 1, P.bark);
}

export function makeGlowCanvas(color, size = 64) {
  const c = makeCanvas(size, size), g = c.getContext('2d');
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grd.addColorStop(0, `rgba(${color},0.82)`);
  grd.addColorStop(0.35, `rgba(${color},0.46)`);
  grd.addColorStop(0.7, `rgba(${color},0.13)`);
  grd.addColorStop(1, `rgba(${color},0)`);
  g.fillStyle = grd; g.fillRect(0, 0, size, size);
  return c;
}
