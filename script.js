const scene = document.getElementById('scene');
const sg = scene.getContext('2d');
sg.imageSmoothingEnabled = false;
const W = 160, H = 180;

const items = [
  { id: 'red-top', type: 'top', color: '#e74c3c' },
  { id: 'blue-top', type: 'top', color: '#3498db' },
  { id: 'green-pants', type: 'bottom', color: '#2ecc71' },
  { id: 'yellow-skirt', type: 'bottom', color: '#f1c40f' },
  { id: 'pink-dress', type: 'dress', color: '#ff69b4' }
];

const worn = { top: null, bottom: null, dress: null };
let start = 0;
let night = false;
let frame = 0;

const P = {
  skin: '#f5d7b5', hair: '#6b4423', hat: '#e8c77a', hatDark: '#c49a4a',
  ink: '#3a2d52', blush: '#ff9aa2', shoe: '#5a4a7a', flower: '#ff5c8a',
  stem: '#7bd389', white: '#ffffff'
};

const FAR = [{w:14,h:30},{w:10,h:44},{w:16,h:26},{w:12,h:38},{w:18,h:30},{w:10,h:50}];
const NEAR = [{w:20,h:36},{w:14,h:26},{w:22,h:44},{w:16,h:30},{w:18,h:40}];

const STARS = Array.from({ length: 60 }, (_, i) => ({
  x: (i * 37) % W,
  y: (i * 23) % 110,
  phase: i * 1.7,
  big: i % 5 === 0
}));

const thumbs = [0, 1, 2].map(i => document.getElementById('t' + i));
const thumbCtx = thumbs.map(c => {
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  return g;
});

function px(g, x, y, w, h, c) {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function pixelCircle(g, cx, cy, r, c) {
  g.fillStyle = c;
  for (let dy = -r; dy <= r; dy++) {
    const w = Math.floor(Math.sqrt(r * r - dy * dy));
    g.fillRect(cx - w, cy + dy, w * 2 + 1, 1);
  }
}

// ---------- Background ----------

function drawCity(offset, baseY, body, win, list) {
  const total = list.reduce((s, b) => s + b.w, 0);
  let x = ((offset % total) + total) % total - total;
  while (x < W) {
    for (const b of list) {
      if (x + b.w > 0 && x < W) {
        px(sg, x, baseY - b.h, b.w, b.h, body);
        for (let wy = baseY - b.h + 4; wy < baseY - 4; wy += 6) {
          for (let wx = x + 3; wx < x + b.w - 3; wx += 5) {
            px(sg, wx, wy, 2, 3, win);
          }
        }
      }
      x += b.w;
    }
  }
}

function drawBackground() {
  const grad = sg.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, night ? '#1b1640' : '#6ec6ff');
  grad.addColorStop(1, night ? '#4a3b7a' : '#ffd6e8');
  sg.fillStyle = grad;
  sg.fillRect(0, 0, W, H);

  if (night) {
    for (const s of STARS) {
      const t = Math.sin(frame / 20 + s.phase);
      if (t < -0.4) continue;
      const c = t > 0.6 ? '#ffffff' : '#c9c2f0';
      px(sg, s.x, s.y, 1, 1, c);
      if (s.big) {
        px(sg, s.x - 1, s.y, 3, 1, c);
        px(sg, s.x, s.y - 1, 1, 3, c);
      }
    }
    pixelCircle(sg, 130, 30, 9, '#fff6c9');
  } else {
    const sunX = 110 + Math.round(Math.cos(frame / 400) * 12);
    pixelCircle(sg, sunX, 30, 12, '#fff3c4');
    pixelCircle(sg, sunX, 30, 8, '#fff3a0');
  }

  const cloud = night ? '#6a5fa0' : '#ffffff';
  for (const c of [{y:20,s:1,sp:0.12,o:0},{y:45,s:0.7,sp:0.08,o:70},{y:12,s:0.8,sp:0.1,o:130}]) {
    const x = ((c.o + frame * c.sp) % (W + 60)) - 30;
    px(sg, x, c.y, 24 * c.s, 6 * c.s, cloud);
    px(sg, x + 6 * c.s, c.y - 4 * c.s, 12 * c.s, 4 * c.s, cloud);
  }

  drawCity(-Math.floor(frame * 0.15), 118,
    night ? '#4a3f7a' : '#b39ddb', night ? '#8c7fc4' : '#e6d9ff', FAR);
  drawCity(-Math.floor(frame * 0.35), 140,
    night ? '#6b2f5c' : '#f48fb1', night ? '#ffd27a' : '#ffe0ec', NEAR);

  px(sg, 0, 140, W, 40, night ? '#2a2050' : '#e8b4d8');
  px(sg, 0, 140, W, 3, night ? '#3c2f70' : '#d49ac4');
  for (let x = 0; x < W; x += 12) {
    px(sg, x, 152, 6, 2, night ? '#3c2f70' : '#d49ac4');
  }
}

// ---------- Character ----------

function drawCharacter() {
  const b = Math.round(Math.sin(frame / 12));
  const blink = frame % 180 < 6;

  px(sg, 52, 138, 56, 3, 'rgba(60,40,90,0.3)');

  px(sg, 48, 90 + b, 8, 30, P.skin);
  px(sg, 104, 90 + b, 8, 30, P.skin);

  px(sg, 64, 122, 12, 14, P.skin);
  px(sg, 84, 122, 12, 14, P.skin);
  px(sg, 62, 134, 16, 6, P.shoe);
  px(sg, 82, 134, 16, 6, P.shoe);

  px(sg, 60, 84 + b, 40, 40, P.skin);

  drawBottom(b);
  drawTop(b);
  drawDress(b);

  px(sg, 106, 86 + b, 10, 10, P.flower);
  px(sg, 108, 88 + b, 6, 6, '#ffb3c6');
  px(sg, 110, 96 + b, 3, 30, P.stem);

  px(sg, 52, 34 + b, 56, 50, P.skin);
  px(sg, 50, 46 + b, 60, 6, P.hair);

  px(sg, 56, 22 + b, 48, 18, P.hat);
  px(sg, 56, 34 + b, 48, 4, P.hatDark);
  px(sg, 40, 38 + b, 80, 5, P.hatDark);

  if (!blink) {
    px(sg, 64, 62 + b, 6, 8, P.ink);
    px(sg, 90, 62 + b, 6, 8, P.ink);
    px(sg, 65, 63 + b, 2, 2, P.white);
    px(sg, 91, 63 + b, 2, 2, P.white);
  } else {
    px(sg, 64, 66 + b, 6, 2, P.ink);
    px(sg, 90, 66 + b, 6, 2, P.ink);
  }

  px(sg, 56, 74 + b, 8, 4, P.blush);
  px(sg, 96, 74 + b, 8, 4, P.blush);

  px(sg, 76, 77 + b, 8, 1, P.ink);
  px(sg, 75, 76 + b, 1, 1, P.ink);
  px(sg, 84, 76 + b, 1, 1, P.ink);
}

function drawTop(b) {
  const top = items.find(i => i.id === worn.top);
  if (!top) return;
  const c = top.color;
  px(sg, 58, 84 + b, 44, 34, c);
  px(sg, 48, 88 + b, 10, 22, c);
  px(sg, 102, 88 + b, 10, 22, c);
  px(sg, 74, 84 + b, 12, 3, 'rgba(255,255,255,0.5)');
}

function drawBottom(b) {
  const bottom = items.find(i => i.id === worn.bottom);
  if (!bottom) return;
  const c = bottom.color;
  if (bottom.id === 'green-pants') {
    px(sg, 60, 114 + b, 40, 14, c);
    px(sg, 64, 122, 12, 14, c);
    px(sg, 84, 122, 12, 14, c);
  } else {
    for (let y = 114; y < 130; y++) {
      const w = 40 + (y - 114) * 1.2;
      px(sg, 80 - w / 2, y + b, w, 1, c);
    }
  }
}

function drawDress(b) {
  const dress = items.find(i => i.id === worn.dress);
  if (!dress) return;
  const c = dress.color;
  for (let y = 84; y < 133; y++) {
    const w = 36 + (y - 84) * 0.7;
    px(sg, 80 - w / 2, y + b, w, 1, c);
  }
  px(sg, 48, 88 + b, 10, 22, c);
  px(sg, 102, 88 + b, 10, 22, c);
  for (const [x, y] of [[70,100],[92,110],[78,120],[96,126],[66,116]]) {
    px(sg, x, y + b, 2, 2, P.white);
  }
}

// ---------- Tray ----------

function drawIcon(g, item) {
  g.clearRect(0, 0, 40, 40);
  if (!item) return;
  const c = item.color;
  if (item.type === 'top') {
    px(g, 12, 8, 16, 24, c);
    px(g, 6, 8, 6, 10, c);
    px(g, 28, 8, 6, 10, c);
    px(g, 17, 8, 6, 3, 'rgba(255,255,255,0.5)');
  } else if (item.id === 'green-pants') {
    px(g, 10, 6, 20, 8, c);
    px(g, 10, 14, 8, 20, c);
    px(g, 22, 14, 8, 20, c);
  } else if (item.id === 'yellow-skirt') {
    for (let y = 8; y < 30; y++) {
      const w = 12 + (y - 8) * 0.9;
      px(g, 20 - w / 2, y, w, 1, c);
    }
  } else {
    for (let y = 6; y < 34; y++) {
      const w = 8 + (y - 6) * 0.7;
      px(g, 20 - w / 2, y, w, 1, c);
    }
    px(g, 10, 6, 6, 10, c);
    px(g, 24, 6, 6, 10, c);
  }
}

function renderTray() {
  for (let i = 0; i < 3; i++) {
    const item = items[start + i];
    drawIcon(thumbCtx[i], item);
    thumbs[i].style.visibility = item ? 'visible' : 'hidden';
    thumbs[i].classList.toggle('worn', !!item && worn[item.type] === item.id);
  }
}

// ---------- Actions ----------

function toggleWear(item) {
  if (worn[item.type] === item.id) {
    worn[item.type] = null;
    return;
  }
  worn[item.type] = item.id;
  if (item.type === 'dress') {
    worn.top = null;
    worn.bottom = null;
  } else {
    worn.dress = null;
  }
}

function pick(i) {
  const item = items[start + i];
  if (!item) return;
  toggleWear(item);
  renderTray();
}

function shift(d) {
  start = Math.max(0, Math.min(items.length - 3, start + d));
  renderTray();
}

function resetAll() {
  worn.top = null;
  worn.bottom = null;
  worn.dress = null;
  renderTray();
}

function toggleNight() {
  night = !night;
  document.getElementById('toggle').textContent = night ? '☀' : '☾';
}

window.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') shift(-1);
  else if (e.key === 'ArrowRight') shift(1);
  else if (['1', '2', '3'].includes(e.key)) pick(Number(e.key) - 1);
  else if (e.key === 'r' || e.key === 'R') resetAll();
  else if (e.key === 'd' || e.key === 'D') toggleNight();
});

// ---------- Main loop ----------

function loop() {
  frame++;
  sg.clearRect(0, 0, W, H);
  drawBackground();
  drawCharacter();
  requestAnimationFrame(loop);
}

renderTray();
loop();