// Hollow Harvest — game loop, farming rules, UI and input.
import { CROP_DEFS, makeIconCanvas, clamp } from './sprites.js';
import { FIELD, DOOR, SHOP_DOOR } from './world-art.js';
import { createScene } from './scene.js';
import { Chiptune } from './audio.js';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const GOAL = 250;
const DAY_START = 18 * 60;
const DAY_END = 30 * 60;
const TIME_RATE = 8; // game minutes per real second -> 90 seconds per night
const SAVE_KEY = 'hollow-harvest-save-v1';
const SOUND_KEY = 'hollow-harvest-sound';

const TOOLS = [
  { id: 'hoe', name: 'HOE', icon: 'hoe', desc: 'Till bare soil in the field' },
  { id: 'can', name: 'WATERING CAN', icon: 'can', desc: 'Water thirsty crops' },
  { id: 'pumpkin', name: 'PUMPKIN SEEDS', icon: 'pumpkin-seed', desc: 'Plant Pumpkin · 2 nights · sells for 22' },
  { id: 'candy', name: 'CANDY CORN SEEDS', icon: 'candy-seed', desc: 'Plant Candy Corn · 3 nights · sells for 38' },
  { id: 'ghost', name: 'GHOST BLOOM SEEDS', icon: 'ghost-seed', desc: 'Plant Ghost Bloom · 4 nights · sells for 65' }
];
const SEED_ORDER = ['pumpkin', 'candy', 'ghost'];
const DIRV = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const CHARMS = [
  { id: 'tonic', name: 'MOON TONIC', icon: 'energy', price: 120, desc: '+25 max energy, forever' },
  { id: 'can', name: 'ENCHANTED CAN', icon: 'can', price: 160, desc: 'Waters 3 crops in a row' }
];

const canvas = $('#game');
const scene = createScene(canvas);
const audio = new Chiptune();
const app = $('#app');
const titleScreen = $('#title-screen');
const promptEl = $('#world-prompt');
const toastEl = $('#toast');
const guideEl = $('#guide');
const hotbarEl = $('#hotbar');

let state, player, modalOpen = null, locked = false, victoryPending = false;
let moveKeys = new Set(), touchDirs = new Set();
let soundOn = localStorage.getItem(SOUND_KEY) !== 'off';
let toastTimer = 0;
let slotEls = [], countEls = {};
let hudAcc = 0;

// ---------- state ----------
function makeTiles() {
  return Array.from({ length: FIELD.cols * FIELD.rows }, () => ({ tilled: false, crop: null }));
}
function createState() {
  return {
    screen: 'title', day: 1, time: DAY_START, coins: 40, energy: 100, maxEnergy: 100, earnedTotal: 0,
    seeds: { pumpkin: 5, candy: 2, ghost: 0 }, toolIdx: 0, upgrades: { tonic: false, can: false },
    tiles: makeTiles(), stats: { harvested: 0, planted: 0, tilled: 0, watered: 0, earnedToday: 0, harvestedToday: 0 },
    guide: { till: 0, plant: 0, water: 0, sleep: false }, guideDone: false,
    won: false, wonShown: false, fireworks: 0
  };
}
function makePlayer() { return { x: 216, y: 152, dir: 'down', moving: false, phase: 0 }; }

function saveGame() {
  if (state.screen !== 'game') return;
  try {
    const data = {
      v: 1, day: state.day, time: state.time, coins: state.coins, energy: state.energy, maxEnergy: state.maxEnergy,
      earnedTotal: state.earnedTotal, seeds: state.seeds, toolIdx: state.toolIdx, upgrades: state.upgrades,
      stats: state.stats, guide: state.guide, guideDone: state.guideDone, won: state.won, wonShown: state.wonShown,
      tiles: state.tiles.map(t => ({ tilled: t.tilled, crop: t.crop ? { type: t.crop.type, stage: t.crop.stage, watered: t.crop.watered } : null })),
      px: player.x, py: player.y, pd: player.dir, savedAt: Date.now()
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch { /* storage unavailable — keep playing */ }
}
function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    if (!d || d.v !== 1 || !Array.isArray(d.tiles) || d.tiles.length !== FIELD.cols * FIELD.rows) return null;
    const s = createState();
    s.day = clamp(d.day | 0, 1, 9999) || 1;
    s.time = clamp(Number(d.time) || DAY_START, DAY_START, DAY_END);
    s.coins = Math.max(0, Math.floor(Number(d.coins) || 0));
    s.maxEnergy = Math.max(100, Math.floor(Number(d.maxEnergy) || 100));
    s.energy = clamp(Math.floor(Number(d.energy) || s.maxEnergy), 0, s.maxEnergy);
    s.earnedTotal = Math.max(0, Math.floor(Number(d.earnedTotal) || 0));
    for (const k of SEED_ORDER) s.seeds[k] = clamp(Math.floor(Number(d.seeds?.[k]) || 0), 0, 999);
    s.toolIdx = clamp(d.toolIdx | 0, 0, TOOLS.length - 1);
    s.upgrades.tonic = !!d.upgrades?.tonic; s.upgrades.can = !!d.upgrades?.can;
    Object.assign(s.stats, d.stats || {});
    Object.assign(s.guide, d.guide || {});
    s.guideDone = !!d.guideDone; s.won = !!d.won; s.wonShown = !!d.wonShown;
    s.tiles = d.tiles.map(t => {
      const crop = t?.crop && CROP_DEFS[t.crop.type] ? {
        type: t.crop.type,
        stage: clamp(Math.floor(Number(t.crop.stage) || 0), 0, CROP_DEFS[t.crop.type].maxStage),
        watered: !!t.crop.watered
      } : null;
      return { tilled: !!t?.tilled || !!crop, crop };
    });
    s.screen = 'title';
    const pl = makePlayer();
    if (Number.isFinite(d.px) && Number.isFinite(d.py)) { pl.x = clamp(d.px, 16, 432); pl.y = clamp(d.py, 104, 264); }
    pl.dir = ['up', 'down', 'left', 'right'].includes(d.pd) ? d.pd : 'up';
    return { state: s, player: pl };
  } catch { return null; }
}
function hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch { return false; } }

// ---------- icons ----------
function paintIcon(c) {
  const kind = c.dataset.icon, size = Number(c.dataset.size) || 24;
  const src = makeIconCanvas(kind, size);
  c.width = size; c.height = size;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, size, size);
  g.drawImage(src, 0, 0);
}
function paintIcons(root = document) { $$('canvas[data-icon]', root).forEach(paintIcon); }

// ---------- hotbar ----------
function buildHotbar() {
  TOOLS.forEach((tool, i) => {
    const b = document.createElement('button');
    b.className = 'slot'; b.type = 'button';
    b.setAttribute('aria-label', `${i + 1}: ${tool.name}`);
    b.dataset.tool = tool.id;
    const icon = makeIconCanvas(tool.icon, 38);
    icon.style.width = '38px'; icon.style.height = '38px';
    b.appendChild(icon);
    const num = document.createElement('span'); num.className = 'num'; num.textContent = String(i + 1); b.appendChild(num);
    if (SEED_ORDER.includes(tool.id)) {
      const count = document.createElement('span'); count.className = 'count'; count.textContent = '0'; b.appendChild(count);
      countEls[tool.id] = count;
    }
    b.addEventListener('click', () => { selectTool(i); b.blur(); });
    hotbarEl.appendChild(b); slotEls.push(b);
  });
}

// ---------- HUD ----------
function formatClock(minutes) {
  const m = ((minutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(m / 60), mins = Math.floor((m % 60) / 10) * 10;
  let h12 = h24 % 12; if (h12 === 0) h12 = 12;
  const ampm = h24 < 12 ? 'AM' : 'PM';
  return `${h12}:${String(mins).padStart(2, '0')} ${ampm}`;
}
function phaseLabel(h) {
  if (h < 20.5) return 'DUSK';
  if (h < 23.5) return 'NIGHTFALL';
  if (h < 27) return 'MIDNIGHT';
  return 'BEFORE DAWN';
}
function updateHUD() {
  if (!state) return;
  $('#day-num').textContent = String(state.day);
  $('#clock').textContent = formatClock(state.time);
  $('#phase-label').textContent = phaseLabel(state.time / 60);
  $('#night-fill').style.width = `${clamp((state.time - DAY_START) / (DAY_END - DAY_START) * 100, 0, 100)}%`;
  const earned = Math.min(state.earnedTotal, GOAL);
  $('#fund-text').textContent = `${earned} / ${GOAL}`;
  $('#fund-fill').style.width = `${clamp(state.earnedTotal / GOAL * 100, 0, 100)}%`;
  $('#coin-num').textContent = String(state.coins);
  $('#energy-text').textContent = `${state.energy}/${state.maxEnergy}`;
  const ef = $('#energy-fill');
  ef.style.width = `${clamp(state.energy / state.maxEnergy * 100, 0, 100)}%`;
  ef.classList.toggle('low', state.energy / state.maxEnergy < 0.3);
  updateHotbarUI();
  updateGuide();
}
function updateHotbarUI() {
  slotEls.forEach((el, i) => {
    const sel = i === state.toolIdx;
    el.classList.toggle('selected', sel);
    el.setAttribute('aria-pressed', sel ? 'true' : 'false');
  });
  for (const k of SEED_ORDER) {
    const el = countEls[k]; if (!el) continue;
    el.textContent = `×${state.seeds[k]}`;
    el.classList.toggle('zero', state.seeds[k] <= 0);
  }
  const tool = TOOLS[state.toolIdx];
  $('#tool-name').textContent = tool.name;
  let desc = tool.desc;
  if (tool.id === 'can' && state.upgrades.can) desc += ' · Enchanted: waters 3 in a row';
  $('#tool-desc').textContent = desc;
}
function updateGuide() {
  if (!state.guide) return;
  const g = state.guide;
  const rows = { till: Math.min(3, g.till || 0), plant: Math.min(2, g.plant || 0), water: Math.min(2, g.water || 0) };
  for (const [key, need] of [['till', 3], ['plant', 2], ['water', 2]]) {
    const li = guideEl.querySelector(`[data-guide="${key}"]`);
    li.classList.toggle('done', rows[key] >= need);
    li.querySelector('b').textContent = `${rows[key]}/${need}`;
  }
  const sl = guideEl.querySelector('[data-guide="sleep"]');
  sl.classList.toggle('done', !!g.sleep);
  guideEl.classList.toggle('done', !!state.guideDone && !!g.sleep);
}

// ---------- toast ----------
function showToast(msg, type = '', ms = 2800) {
  toastEl.textContent = msg;
  toastEl.className = `toast ${type}`;
  toastEl.style.animationDuration = `${ms}ms`;
  void toastEl.offsetWidth;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms + 60);
}

// ---------- modals ----------
function openModal(id) {
  $$('.modal').forEach(m => m.classList.toggle('hidden', m.id !== id));
  $('#' + id).classList.remove('hidden');
  modalOpen = id;
  moveKeys.clear(); touchDirs.clear();
  $$('.dpad-btn.held, .touch-action.held').forEach(b => b.classList.remove('held'));
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}
function closeModal(id) {
  if (!id) id = modalOpen;
  if (!id || modalOpen !== id) return;
  $('#' + id).classList.add('hidden');
  modalOpen = null; locked = false;
  if (state.screen === 'game') saveGame();
  if (id === 'modal-victory') {
    state.fireworks = Math.max(state.fireworks, 5);
    showToast('THE FESTIVAL CONTINUES — KEEP FARMING!', 'good', 2800);
    audio.sfx('ui');
  }
  updateHUD();
}
function onEscape() {
  if (!modalOpen) {
    if (state.screen === 'game') { audio.sfx('ui'); openModal('modal-help'); }
    return;
  }
  if (modalOpen === 'modal-morning') return; // must begin the night
  closeModal(modalOpen);
}

// ---------- title / game start ----------
function refreshContinue() {
  $('#btn-continue').classList.toggle('hidden', !hasSave());
}
function applySoundUI() {
  $('#btn-title-sound').textContent = `SOUND: ${soundOn ? 'ON' : 'OFF'}`;
  const c = $('#btn-sound canvas');
  if (c) { c.dataset.icon = soundOn ? 'sound-on' : 'sound-off'; paintIcon(c); }
  $('#btn-sound').setAttribute('aria-label', soundOn ? 'Mute sound' : 'Enable sound');
}
function toggleSound() {
  soundOn = !soundOn;
  try { localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off'); } catch {}
  audio.init(); audio.setEnabled(soundOn);
  applySoundUI();
  if (soundOn) { audio.sfx('ui'); if (state.screen === 'game') audio.startMusic(); }
}
function returnToTitle() {
  if (state.screen === 'game') saveGame();
  $$('.modal').forEach(m => m.classList.add('hidden'));
  modalOpen = null; locked = false; victoryPending = false;
  state.screen = 'title';
  document.body.classList.remove('playing');
  titleScreen.classList.remove('hidden');
  moveKeys.clear(); touchDirs.clear();
  promptEl.classList.remove('show');
  refreshContinue(); applySoundUI();
}
function beginGame(fresh) {
  let loaded = null;
  if (!fresh) loaded = loadGame();
  if (loaded) {
    state = loaded.state; player = loaded.player;
  } else {
    fresh = true;
    state = createState(); player = makePlayer(); player.dir = 'down';
  }
  state.screen = 'game';
  state.fireworks = 0;
  modalOpen = null; locked = false; victoryPending = false;
  $$('.modal').forEach(m => m.classList.add('hidden'));
  titleScreen.classList.add('hidden');
  document.body.classList.add('playing');
  moveKeys.clear(); touchDirs.clear();
  audio.init(); audio.setEnabled(soundOn); audio.startMusic();
  promptEl.classList.remove('show');
  updateHUD();
  saveGame();
  if (fresh) {
    showToast('NIGHT 1 — TILL SOIL WITH THE HOE, PLANT SEEDS, THEN WATER!', 'good', 4200);
  } else {
    let ripe = 0;
    for (const t of state.tiles) if (t.crop && t.crop.stage >= CROP_DEFS[t.crop.type].maxStage) ripe++;
    if (ripe) { showToast(`WELCOME BACK — ${ripe} CROP${ripe > 1 ? 'S ARE' : ' IS'} READY TO HARVEST!`, 'good', 3200); audio.sfx('grow'); }
    else showToast('WELCOME BACK TO THE HOLLOW!', 'good', 2600);
    if (state.won) { state.fireworks = 5; scene.celebrate(); audio.startMusic(); }
  }
}
function selectTool(i) {
  if (state.screen !== 'game' || modalOpen || locked || victoryPending) return;
  if (i < 0 || i >= TOOLS.length) return;
  if (state.toolIdx === i) return;
  state.toolIdx = i;
  updateHUD();
  audio.init(); audio.sfx('select');
  saveGame();
}

// ---------- farming ----------
function isMature(crop) { return !!crop && crop.stage >= CROP_DEFS[crop.type].maxStage; }
function tileIndexAtPx(px, py) {
  const tx = Math.floor(px / 16), ty = Math.floor(py / 16);
  return tileInfo(tx, ty);
}
function tileInfo(tx, ty) {
  if (tx < FIELD.x || tx >= FIELD.x + FIELD.cols || ty < FIELD.y || ty >= FIELD.y + FIELD.rows) return null;
  const idx = (ty - FIELD.y) * FIELD.cols + (tx - FIELD.x);
  return { tx, ty, idx, tile: state.tiles[idx] };
}
function actionForTile(tile) {
  const tool = TOOLS[state.toolIdx].id;
  if (!tile.tilled) {
    const ok = tool === 'hoe';
    return { type: 'till', ok, prompt: ok ? 'TILL SOIL' : 'TILL WITH [1]', color: ok ? '#ffe6a8' : '#a999c4' };
  }
  if (tile.crop) {
    if (isMature(tile.crop)) return { type: 'harvest', ok: true, prompt: 'HARVEST', color: '#ffe08a' };
    if (tile.crop.watered) return { type: 'none', ok: false, prompt: 'WATERED', color: '#7ce4d4', soft: true };
    const ok = tool === 'can';
    return { type: 'water', ok, prompt: ok ? 'WATER' : 'DRY — USE CAN [2]', color: ok ? '#7ce4d4' : '#a999c4' };
  }
  // tilled, empty
  if (SEED_ORDER.includes(tool)) {
    const have = state.seeds[tool] > 0;
    return { type: 'plant', seed: tool, ok: have, prompt: have ? `PLANT ${CROP_DEFS[tool].name.toUpperCase()}` : 'OUT OF SEEDS', color: have ? '#ffe6a8' : '#ff9b8a' };
  }
  return { type: 'none', ok: false, prompt: 'PLANT SEEDS [3-5]', color: '#a999c4', soft: true };
}
function fieldFocus() {
  const dv = DIRV[player.dir];
  const cands = [
    tileIndexAtPx(player.x + dv.x * 12, player.y - 3 + dv.y * 12),
    tileIndexAtPx(player.x, player.y - 3)
  ];
  for (const c of cands) if (c) return { ...c, act: actionForTile(c.tile) };
  return null;
}
function getContext() {
  if (Math.abs(player.x - DOOR.x) < 26 && player.y > DOOR.y + 2 && player.y < DOOR.y + 34) return { kind: 'house' };
  if (Math.abs(player.x - SHOP_DOOR.x) < 30 && player.y > SHOP_DOOR.y + 2 && player.y < SHOP_DOOR.y + 34) return { kind: 'shop' };
  const f = fieldFocus();
  return f ? { kind: 'field', ...f } : null;
}
function spendEnergy(cost) {
  if (state.energy < cost) {
    showToast('TOO TIRED — SLEEP AT THE COTTAGE TO RESTORE ENERGY', 'bad', 2600);
    audio.sfx('error'); return false;
  }
  state.energy -= cost; return true;
}
function updatePrompt(ctxInfo, playing) {
  if (!playing || !ctxInfo) { promptEl.classList.remove('show'); return; }
  const key = document.body.classList.contains('touch-mode') ? 'A' : 'E';
  let html, soft = false;
  if (ctxInfo.kind === 'house') html = `<span class="k">${key}</span>SLEEP`;
  else if (ctxInfo.kind === 'shop') html = `<span class="k">${key}</span>TRADE`;
  else {
    const a = ctxInfo.act;
    if (a.ok) html = `<span class="k">${key}</span>${a.prompt}`;
    else { html = a.prompt; soft = true; }
  }
  if (promptEl.dataset.html !== html) { promptEl.innerHTML = html; promptEl.dataset.html = html; }
  const p = scene.project(player.x, player.y - 25);
  const half = promptEl.offsetWidth / 2 + 6;
  const x = clamp(p.x, half, window.innerWidth - half);
  const y = clamp(p.y - 2, 36, window.innerHeight - 30);
  promptEl.style.left = `${x}px`; promptEl.style.top = `${y}px`;
  promptEl.className = `world-prompt show${soft ? ' soft' : ''}`;
}
function harvestTile(info) {
  const { tile, tx, ty } = info, crop = tile.crop;
  if (!isMature(crop)) return;
  const def = CROP_DEFS[crop.type];
  tile.crop = null;
  state.coins += def.sell; state.earnedTotal += def.sell;
  state.stats.harvested++; state.stats.harvestedToday++; state.stats.earnedToday += def.sell;
  const wx = tx * 16 + 8, wy = ty * 16 + 8;
  scene.spawnBurst(wx, wy, 'harvest');
  scene.addFloater(wx, wy - 8, `+${def.sell} COINS`, '#ffd15c');
  audio.sfx('harvest');
  setTimeout(() => audio.sfx('coin'), 110);
  updateHUD(); saveGame();
  if (!state.won && state.earnedTotal >= GOAL) {
    state.won = true; victoryPending = true;
    setTimeout(() => { if (state.screen === 'game') showVictory(); else victoryPending = false; }, 620);
  }
}
function doAction() {
  if (state.screen !== 'game' || modalOpen || locked || victoryPending) return;
  const ctx = getContext();
  if (!ctx) return;
  audio.init();
  if (ctx.kind === 'house') { audio.sfx('ui'); openModal('modal-sleep'); return; }
  if (ctx.kind === 'shop') { openShop(); return; }
  const { tile, tx, ty, act } = ctx;
  const tool = TOOLS[state.toolIdx].id;
  const cx = tx * 16 + 8, cy = ty * 16 + 8;
  if (act.type === 'till') {
    if (tool !== 'hoe') { showToast('SELECT THE HOE [1] TO TILL SOIL', 'bad'); audio.sfx('error'); return; }
    if (!spendEnergy(2)) return;
    tile.tilled = true; tile.crop = null;
    state.stats.tilled++; state.guide.till = (state.guide.till || 0) + 1;
    scene.spawnBurst(cx, cy + 3, 'dirt'); scene.addFloater(cx, cy - 4, 'TILLED', '#f7ecd4');
    audio.sfx('till'); updateHUD(); saveGame();
  } else if (act.type === 'plant') {
    const seed = act.seed;
    if (!SEED_ORDER.includes(tool)) { showToast('PICK A SEED POUCH [3-5] TO PLANT', 'bad'); audio.sfx('error'); return; }
    if (state.seeds[seed] <= 0) { showToast(`OUT OF ${CROP_DEFS[seed].name.toUpperCase()} SEEDS — VISIT THE STALL`, 'bad', 2800); audio.sfx('error'); return; }
    if (!spendEnergy(1)) return;
    state.seeds[seed]--; tile.crop = { type: seed, stage: 0, watered: false };
    state.stats.planted++; state.guide.plant = (state.guide.plant || 0) + 1;
    scene.spawnBurst(cx, cy + 4, 'plant'); scene.addFloater(cx, cy - 4, 'PLANTED', '#c8f59a');
    audio.sfx('plant'); updateHUD(); saveGame();
  } else if (act.type === 'water') {
    if (tool !== 'can') { showToast('SELECT THE WATERING CAN [2] TO WATER CROPS', 'bad', 2600); audio.sfx('error'); return; }
    if (!spendEnergy(1)) return;
    const targets = [{ tile, tx, ty }];
    if (state.upgrades.can) {
      const dv = DIRV[player.dir];
      if (dv.x !== 0) { for (const oy of [-1, 1]) { const n = tileInfo(tx, ty + oy); if (n && n.tile.crop && !n.tile.crop.watered) targets.push(n); } }
      else { for (const ox of [-1, 1]) { const n = tileInfo(tx + ox, ty); if (n && n.tile.crop && !n.tile.crop.watered) targets.push(n); } }
    }
    let count = 0;
    for (const t of targets) {
      const c = t.tile.crop;
      if (!c || c.watered || isMature(c) || c.stage >= CROP_DEFS[c.type].maxStage) continue;
      c.watered = true; count++;
      state.stats.watered++; state.guide.water = (state.guide.water || 0) + 1;
      scene.spawnBurst(t.tx * 16 + 8, t.ty * 16 + 5, 'water');
    }
    scene.addFloater(cx, cy - 4, count > 1 ? `WATERED ×${count}` : 'WATERED', '#8fe9df');
    audio.sfx('water'); updateHUD(); saveGame();
  } else if (act.type === 'harvest') {
    harvestTile(ctx);
  } else {
    if (tile.tilled && !tile.crop) {
      if (SEED_ORDER.includes(tool) && state.seeds[tool] <= 0) showToast(`OUT OF ${CROP_DEFS[tool].name.toUpperCase()} SEEDS — VISIT THE STALL`, 'bad', 2800);
      else showToast('PICK A SEED POUCH [3-5] TO PLANT HERE', '', 2400);
    } else if (tile.crop && tile.crop.watered) {
      showToast('ALREADY WATERED TONIGHT', '', 1700);
    }
    audio.sfx('error');
  }
}

// ---------- shop ----------
function openShop() {
  audio.sfx('ui');
  renderShop();
  openModal('modal-shop');
}
function renderShop() {
  $('#shop-coins').textContent = String(state.coins);
  const seedsEl = $('#shop-seeds');
  seedsEl.innerHTML = SEED_ORDER.map(type => {
    const d = CROP_DEFS[type], can = state.coins >= d.cost;
    return `<div class="shop-card">
      <div class="card-stock">HAVE ×${state.seeds[type]}</div>
      <canvas class="card-icon" data-icon="${type}" data-size="46" aria-hidden="true"></canvas>
      <div class="card-name">${d.name}</div>
      <div class="card-meta">grows in <span class="grow">${d.maxStage} night${d.maxStage > 1 ? 's' : ''}</span></div>
      <div class="card-desc">sells for <b>${d.sell}</b> coins</div>
      <button class="buy-btn" type="button" data-buy-seed="${type}" ${can ? '' : 'disabled'} aria-label="Buy ${d.name} seeds for ${d.cost} coins">${d.cost} COINS</button>
    </div>`;
  }).join('');
  const charmsEl = $('#shop-charms');
  charmsEl.innerHTML = CHARMS.map(ch => {
    const owned = !!state.upgrades[ch.id], can = state.coins >= ch.price;
    return `<div class="shop-card${owned ? ' owned' : ''}">
      <div class="card-stock">${owned ? 'ACTIVE' : 'CHARM'}</div>
      <canvas class="card-icon" data-icon="${ch.icon}" data-size="46" aria-hidden="true"></canvas>
      <div class="card-name">${ch.name}</div>
      <div class="card-desc">${ch.desc}</div>
      ${owned ? `<div class="card-owned">★ OWNED ★</div>` : `<button class="buy-btn" type="button" data-buy-charm="${ch.id}" ${can ? '' : 'disabled'} aria-label="Buy ${ch.name} for ${ch.price} coins">${ch.price} COINS</button>`}
    </div>`;
  }).join('');
  paintIcons($('#modal-shop'));
}
function popWallet() {
  const w = $('.shop-wallet');
  w.classList.remove('pop'); void w.offsetWidth; w.classList.add('pop');
}
function buySeed(type) {
  const d = CROP_DEFS[type]; if (!d) return;
  if (state.coins < d.cost) { audio.sfx('error'); return; }
  state.coins -= d.cost; state.seeds[type] = Math.min(999, state.seeds[type] + 1);
  audio.sfx('buy'); popWallet(); renderShop(); updateHUD(); saveGame();
}
function buyCharm(id) {
  const ch = CHARMS.find(c => c.id === id); if (!ch || state.upgrades[id]) return;
  if (state.coins < ch.price) { audio.sfx('error'); return; }
  state.coins -= ch.price; state.upgrades[id] = true;
  if (id === 'tonic') { state.maxEnergy += 25; state.energy = state.maxEnergy; }
  audio.sfx('buy'); audio.sfx('grow'); popWallet(); renderShop(); updateHUD(); saveGame();
}

// ---------- night cycle ----------
function beginSleep(forced = false) {
  if (locked) return;
  if (modalOpen) { $('#' + modalOpen).classList.add('hidden'); modalOpen = null; }
  locked = true; moveKeys.clear(); touchDirs.clear();
  $$('.dpad-btn.held, .touch-action.held').forEach(b => b.classList.remove('held'));
  promptEl.classList.remove('show');
  const fade = $('#fade');
  $('#fade-text').innerHTML = forced ? 'DAWN BREAKS OVER THE HOLLOW...<br>THE BATS FLY HOME' : 'THE CANDLES DIM...<br>THE BATS TAKE WING';
  fade.classList.add('on');
  audio.sfx('sleep');
  setTimeout(() => {
    if (state.screen !== 'game') return;
    advanceNight();
    fade.classList.remove('on');
    setTimeout(() => {
      if (state.screen !== 'game') return;
      openModal('modal-morning');
    }, 240);
  }, 680);
}
function advanceNight() {
  let grown = 0, ready = 0, thirsty = 0;
  for (const t of state.tiles) {
    if (!t.crop) continue;
    const def = CROP_DEFS[t.crop.type];
    if (t.crop.watered) {
      if (t.crop.stage < def.maxStage) {
        t.crop.stage++; grown++;
        if (t.crop.stage >= def.maxStage) ready++;
      }
    } else thirsty++;
    t.crop.watered = false;
  }
  const oldDay = state.day;
  state.stats.lastGrown = grown; state.stats.lastReady = ready; state.stats.lastThirsty = thirsty;
  state.stats.lastEarned = state.stats.earnedToday || 0;
  state.day++; state.time = DAY_START; state.energy = state.maxEnergy;
  state.stats.earnedToday = 0; state.stats.harvestedToday = 0;
  state.guide.sleep = true; state.guideDone = true;
  const pouch = SEED_ORDER.reduce((n, k) => n + state.seeds[k], 0);
  $('#morning-kicker').textContent = `NIGHT ${oldDay} FADES`;
  $('#morning-title').textContent = `NIGHT ${state.day} BEGINS`;
  const rows = [
    ['Crops grown', grown > 0 ? `+${grown}` : 'none', grown > 0],
    ['Ready to harvest', ready > 0 ? `${ready} ripe!` : 'not yet', ready > 0]
  ];
  if (thirsty > 0) rows.push(['Crops left thirsty', `${thirsty}`, false]);
  rows.push(['Coins earned', `+${state.stats.lastEarned}`, state.stats.lastEarned > 0]);
  rows.push(['Seeds in pouch', `${pouch}`, false]);
  $('#morning-report').innerHTML = rows.map(([k, v, good]) => `<div class="report-row"><span>${k}</span><b class="${good ? 'good' : ''}">${v}</b></div>`).join('');
  $('#btn-begin-night').textContent = `BEGIN NIGHT ${state.day}`;
  // make sure the fields are updated before the summary is shown
  updateHUD(); saveGame();
}
function endMorning() {
  const ready = state.stats.lastReady || 0, grown = state.stats.lastGrown || 0, thirsty = state.stats.lastThirsty || 0;
  closeModal('modal-morning'); // clears locked
  if (ready > 0) { showToast(`${ready} CROP${ready > 1 ? 'S ARE' : ' IS'} RIPE! LOOK FOR THE SPARKLES.`, 'good', 3000); audio.sfx('grow'); }
  else if (grown > 0) { showToast('THE PATCH GREW OVERNIGHT.', 'good', 2400); audio.sfx('grow'); }
  else if (thirsty > 0) { showToast('NOTHING GREW — THOSE CROPS WERE THIRSTY! WATER THEM TONIGHT.', 'bad', 3400); }
  else { showToast(`NIGHT ${state.day} — A FRESH START IN THE PATCH.`, 'good', 2600); }
  saveGame();
}

// ---------- victory ----------
function showVictory() {
  victoryPending = false; state.won = true; state.wonShown = true; state.fireworks = 16;
  const st = state.stats;
  $('#victory-stats').innerHTML = [
    ['NIGHTS FARMED', state.day], ['CROPS HARVESTED', st.harvested], ['TOTAL EARNED', `${state.earnedTotal}`], ['COINS IN POCKET', state.coins]
  ].map(([k, v]) => `<div class="vstat">${k}<b>${v}</b></div>`).join('');
  scene.celebrate(); audio.sfx('win');
  saveGame(); updateHUD();
  openModal('modal-victory');
}

// ---------- movement & input ----------
function held(dir) { return moveKeys.has(dir) || touchDirs.has(dir); }
function updatePlayer(dt) {
  if (state.screen !== 'game' || modalOpen || locked || victoryPending) { player.moving = false; return; }
  const ix = (held('right') ? 1 : 0) - (held('left') ? 1 : 0);
  const iy = (held('down') ? 1 : 0) - (held('up') ? 1 : 0);
  if (!ix && !iy) { player.moving = false; return; }
  const len = Math.hypot(ix, iy), speed = 76;
  const dx = ix / len * speed * dt, dy = iy / len * speed * dt;
  let moved = false;
  if (dx !== 0 && scene.canStand(player.x + dx, player.y)) { player.x += dx; moved = true; }
  if (dy !== 0 && scene.canStand(player.x, player.y + dy)) { player.y += dy; moved = true; }
  // facing: keep an existing diagonal component when possible
  const dirs = [];
  if (iy < 0) dirs.push('up'); if (iy > 0) dirs.push('down'); if (ix < 0) dirs.push('left'); if (ix > 0) dirs.push('right');
  if (dirs.length === 1) player.dir = dirs[0];
  else if (!dirs.includes(player.dir)) player.dir = dirs[0];
  player.moving = moved;
  if (moved) player.phase += dt * 11;
  else player.moving = false;
}
const KEYMAP = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
window.addEventListener('keydown', (e) => {
  const dir = KEYMAP[e.key];
  const isUse = e.key === 'e' || e.key === 'E' || e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter';
  if (state.screen === 'game' && !modalOpen && (dir || isUse)) e.preventDefault();
  if (e.key === 'Escape') { if (!e.repeat) onEscape(); return; }
  if (e.repeat) {
    if (dir && state.screen === 'game' && !modalOpen && !locked && !victoryPending) moveKeys.add(dir);
    return;
  }
  if (modalOpen) return;
  if (state.screen !== 'game' || locked || victoryPending) return;
  if (dir) moveKeys.add(dir);
  if (/^[1-5]$/.test(e.key)) selectTool(Number(e.key) - 1);
  if (isUse) doAction();
});
window.addEventListener('keyup', (e) => { const dir = KEYMAP[e.key]; if (dir) moveKeys.delete(dir); });
window.addEventListener('blur', () => {
  moveKeys.clear(); touchDirs.clear();
  $$('.dpad-btn.held, .touch-action.held').forEach(b => b.classList.remove('held'));
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { moveKeys.clear(); touchDirs.clear(); } });

// touch D-pad & action
$$('.dpad-btn').forEach(btn => {
  const dir = btn.dataset.move;
  const press = (e) => {
    e.preventDefault();
    if (state.screen !== 'game' || modalOpen || locked || victoryPending) return;
    touchDirs.add(dir); btn.classList.add('held');
    try { btn.setPointerCapture(e.pointerId); } catch {}
  };
  const release = () => { touchDirs.delete(dir); btn.classList.remove('held'); };
  btn.addEventListener('pointerdown', press);
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointercancel', release);
  btn.addEventListener('lostpointercapture', release);
});
const actionBtn = $('#btn-touch-action');
actionBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); actionBtn.classList.add('held'); doAction(); });
['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => actionBtn.addEventListener(ev, () => actionBtn.classList.remove('held')));

// ---------- UI wiring ----------
function wireUI() {
  $('#btn-start').addEventListener('click', () => { audio.init(); beginGame(true); });
  $('#btn-continue').addEventListener('click', () => { audio.init(); beginGame(false); });
  $('#btn-title-howto').addEventListener('click', () => { audio.init(); openModal('modal-help'); });
  $('#btn-title-sound').addEventListener('click', toggleSound);
  $('#btn-sound').addEventListener('click', (e) => { toggleSound(); e.currentTarget.blur(); });
  $('#btn-help').addEventListener('click', (e) => { audio.init(); audio.sfx('ui'); openModal('modal-help'); e.currentTarget.blur(); });
  $('#btn-back-title').addEventListener('click', () => { closeModal('modal-help'); returnToTitle(); });
  $('#btn-sleep-yes').addEventListener('click', () => beginSleep(false));
  $('#btn-begin-night').addEventListener('click', endMorning);
  $('#btn-victory-continue').addEventListener('click', () => closeModal('modal-victory'));
  $$('[data-close]').forEach(el => el.addEventListener('click', () => closeModal(el.dataset.close)));
  $$('.modal').forEach(m => m.addEventListener('pointerdown', (e) => {
    if (e.target !== m) return;
    if (m.id === 'modal-morning') return;
    closeModal(m.id);
  }));
  $('#shop-seeds').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-buy-seed]'); if (!btn || btn.disabled) return;
    buySeed(btn.dataset.buySeed);
  });
  $('#shop-charms').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-buy-charm]'); if (!btn || btn.disabled) return;
    buyCharm(btn.dataset.buyCharm);
  });
  app.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('resize', () => { scene.resize(); });
  window.addEventListener('pagehide', saveGame);
}

// ---------- boot ----------
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches;
  document.body.classList.toggle('touch-mode', !!coarse || w <= 820);
  scene.resize();
}
function init() {
  resize();
  buildHotbar();
  paintIcons();
  applySoundUI();
  wireUI();
  const saved = loadGame();
  if (saved) { state = saved.state; player = saved.player; }
  else { state = createState(); player = makePlayer(); player.dir = 'down'; }
  refreshContinue();
  updateHUD();
  // first frame camera snap is handled by scene on first render
  requestAnimationFrame(frame);
}
let lastT = 0, elapsed = 0;
function frame(now) {
  const rawDt = (now - lastT) / 1000;
  const dt = Math.min(0.05, Math.max(0, rawDt || 0.016));
  lastT = now; elapsed += dt;
  if (state.screen === 'game') {
    if (!modalOpen && !locked && !victoryPending && state.time < DAY_END) {
      state.time = Math.min(DAY_END, state.time + dt * TIME_RATE);
      if (state.time >= DAY_END) beginSleep(true);
    }
    if (state.fireworks > 0) state.fireworks = Math.max(0, state.fireworks - dt);
  }
  updatePlayer(dt);
  const active = state.screen === 'game' && !modalOpen && !locked && !victoryPending;
  let ctxInfo = null, target = null;
  if (active) {
    ctxInfo = getContext();
    if (ctxInfo && ctxInfo.kind === 'field') target = { tx: ctxInfo.tx, ty: ctxInfo.ty, color: ctxInfo.act.color };
  }
  hudAcc += dt;
  if (state.screen === 'game' && hudAcc > 0.1) { hudAcc = 0; updateHUD(); }
  scene.render({ state, player, t: elapsed, dt, title: state.screen === 'title', target });
  updatePrompt(ctxInfo, active);
  requestAnimationFrame(frame);
}
init();
