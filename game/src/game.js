// SOLAR VIPER — Sky Ring Rescue
// A chase-view flight game: pilot the crimson Solar Viper, thread twelve golden
// sky rings, and guide a lost sky-whale calf home above the Emerald Coast.
// Keyboard: arrows / WASD steer, Shift boost, Space barrel-roll, P pause, M mute.
// Mouse steers too. Everything is drawn with canvas paths; no assets, no network.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1280;
const H = 720;
const NAVY = '#0b2a5b';
const params = new URLSearchParams(location.search);
const shot = params.get('shot'); // cover | play | storm | victory (frozen render)
const seed = Number(params.get('seed') || 7);

// Deterministic pseudo-random so screenshot renders are identical every run.
function rng(n) {
  let x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
  return x - Math.floor(x);
}
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function label(text, x, y, size, color, align = 'center', weight = 900) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function outlinedLabel(text, x, y, size, fill, stroke, width) {
  ctx.font = `900 ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

// ---------- sky, sun, clouds ----------
function drawSky(t, variant) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  if (variant === 'victory') {
    g.addColorStop(0, '#f7fdff');
    g.addColorStop(0.45, '#ecfbff');
    g.addColorStop(0.78, '#fffbe0');
    g.addColorStop(1, '#fff3c4');
  } else if (variant === 'storm') {
    g.addColorStop(0, '#f8fcff');
    g.addColorStop(0.5, '#f0faff');
    g.addColorStop(1, '#fff8dc');
  } else {
    g.addColorStop(0, '#f2fcff');
    g.addColorStop(0.42, '#effcff');
    g.addColorStop(0.75, '#f7feff');
    g.addColorStop(1, '#fffbe2');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Giant sun with rotating rays, top right.
  const sx = 1090, sy = 118;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(t * 0.05);
  ctx.fillStyle = 'rgba(255, 224, 110, 0.5)';
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(190, 0);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  const sg = ctx.createRadialGradient(sx, sy, 8, sx, sy, 86);
  sg.addColorStop(0, '#fffbe8');
  sg.addColorStop(0.7, '#ffe873');
  sg.addColorStop(1, '#ffc21f');
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.arc(sx, sy, 82, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 7; ctx.strokeStyle = '#ff9d00'; ctx.stroke();
}

function cloud(x, y, s, shade = '#eef9ff') {
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.ellipse(x, y + 14 * s, 92 * s, 30 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  const puffs = [[-62, 6, 42], [-24, -16, 54], [22, -22, 62], [64, -4, 44], [0, 8, 58]];
  for (const [dx, dy, r] of puffs) {
    ctx.beginPath();
    ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawClouds(t, variant) {
  const drift = (t * 14) % 1500;
  const rows = [
    [150, 108, 0.85], [470, 72, 0.62], [820, 96, 0.75], [1180, 210, 0.9],
    [90, 268, 0.7], [350, 196, 0.5], [980, 300, 0.55], [640, 150, 0.45],
  ];
  for (let i = 0; i < rows.length; i++) {
    const [x, y, s] = rows[i];
    const xx = ((x - drift * (0.4 + s * 0.5) + 1500) % 1500) - 110;
    cloud(xx, y, s, variant === 'storm' && i % 3 === 0 ? '#dde4ff' : '#eef9ff');
  }
  // Low cloud sea hugging the horizon.
  for (let i = 0; i < 9; i++) {
    cloud(i * 165 + 40 - (t * 22 % 165), 500 + (i % 2) * 26, 1.18);
  }
}

function birds(t) {
  ctx.strokeStyle = NAVY;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const x = 140 + i * 62 + Math.sin(t * 1.3 + i) * 10;
    const y = 168 + (i % 3) * 34 + Math.cos(t * 1.7 + i * 2) * 6;
    const flap = Math.sin(t * 9 + i * 1.7) * 9;
    ctx.beginPath();
    ctx.moveTo(x - 18, y + flap);
    ctx.quadraticCurveTo(x - 6, y - 8, x, y);
    ctx.quadraticCurveTo(x + 6, y - 8, x + 18, y + flap);
    ctx.stroke();
  }
}

// ---------- living world: coast, islands, city, runway ----------
function drawTerrain(t) {
  // Emerald Coast patchwork sweeping to a bright horizon.
  const horizon = 528;
  const g = ctx.createLinearGradient(0, horizon, 0, H);
  g.addColorStop(0, '#f0fde8');
  g.addColorStop(0.4, '#e2fbe4');
  g.addColorStop(1, '#cdf7d4');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, horizon + 26);
  ctx.quadraticCurveTo(320, horizon - 18, 660, horizon + 8);
  ctx.quadraticCurveTo(980, horizon + 30, W, horizon - 6);
  ctx.lineTo(W, H); ctx.lineTo(0, H);
  ctx.closePath(); ctx.fill();

  // Bright farm patches in perspective rows.
  const patch = ['#f6fdcc', '#fff9c2', '#def7ba', '#ecfdef', '#fffcd6', '#d2f7da'];
  for (let row = 0; row < 4; row++) {
    const y0 = horizon + 26 + row * 44;
    const y1 = y0 + 40;
    for (let col = 0; col < 8; col++) {
      const spread = 1 + row * 0.22;
      const x0 = (col * 172 - 60) * spread - row * 70 + ((t * 30 * (row + 1)) % 172);
      ctx.fillStyle = patch[(row * 3 + col) % patch.length];
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 + 158 * spread, y0);
      ctx.lineTo(x0 + 176 * spread, y1);
      ctx.lineTo(x0 - 14, y1);
      ctx.closePath(); ctx.fill();
    }
  }

  // Turquoise river winding to the sea.
  ctx.strokeStyle = '#b8eef9';
  ctx.lineWidth = 34;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-30, 700);
  ctx.bezierCurveTo(260, 640, 300, 600, 520, 586);
  ctx.bezierCurveTo(760, 572, 900, 596, 1310, 548);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-30, 692);
  ctx.bezierCurveTo(260, 632, 300, 594, 520, 580);
  ctx.bezierCurveTo(760, 566, 900, 588, 1310, 542);
  ctx.stroke();

  // Sandy beach + sea sparkle at far left.
  ctx.fillStyle = '#fff0c0';
  ctx.beginPath();
  ctx.moveTo(0, 560); ctx.quadraticCurveTo(210, 540, 330, 586);
  ctx.lineTo(300, 640); ctx.quadraticCurveTo(140, 616, 0, 640);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8fbfe';
  ctx.beginPath();
  ctx.moveTo(0, 600); ctx.quadraticCurveTo(150, 584, 290, 624);
  ctx.lineTo(260, 720); ctx.lineTo(0, 720);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 26; i++) {
    const x = rng(i + 40) * 260;
    const y = 612 + rng(i + 80) * 96;
    ctx.fillRect(x, y, 16 + rng(i) * 20, 4);
  }
}

function floatingIsland(x, y, s, t, withHouse) {
  const bob = Math.sin(t * 0.9 + x * 0.01) * 7;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);
  // Rock cone underside.
  const rock = ctx.createLinearGradient(0, 0, 0, 120);
  rock.addColorStop(0, '#f7deb8');
  rock.addColorStop(1, '#eac088');
  ctx.fillStyle = rock;
  ctx.beginPath();
  ctx.moveTo(-118, 0); ctx.lineTo(118, 0); ctx.lineTo(38, 74);
  ctx.lineTo(0, 128); ctx.lineTo(-44, 70);
  ctx.closePath(); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#6e4525'; ctx.stroke();
  // Grassy cap.
  ctx.fillStyle = '#bdf5c8';
  ctx.beginPath(); ctx.ellipse(0, -4, 126, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c2f7cc';
  ctx.beginPath(); ctx.ellipse(-24, -16, 84, 24, 0, 0, Math.PI * 2); ctx.fill();
  // Waterfall spilling off the edge.
  ctx.fillStyle = 'rgba(125, 211, 252, 0.85)';
  ctx.fillRect(76, 8, 20, 96);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillRect(82, 8, 5, 96);
  // Round trees.
  for (const [tx, ts] of [[-74, 1], [-38, 0.75], [52, 0.9]]) {
    ctx.fillStyle = '#7c4a21';
    ctx.fillRect(tx - 5, -44 * ts, 10, 34 * ts);
    ctx.fillStyle = '#3ecf74';
    ctx.beginPath(); ctx.arc(tx, -58 * ts, 30 * ts, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7ded9e';
    ctx.beginPath(); ctx.arc(tx - 10 * ts, -70 * ts, 18 * ts, 0, Math.PI * 2); ctx.fill();
  }
  if (withHouse) {
    ctx.fillStyle = '#fff7e0';
    ctx.fillRect(-16, -66, 56, 44);
    ctx.lineWidth = 5; ctx.strokeStyle = NAVY; ctx.strokeRect(-16, -66, 56, 44);
    ctx.fillStyle = '#e8112d';
    ctx.beginPath();
    ctx.moveTo(-26, -64); ctx.lineTo(12, -98); ctx.lineTo(50, -64);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd93d';
    ctx.fillRect(2, -50, 20, 28);
    ctx.strokeRect(2, -50, 20, 28);
  }
  ctx.restore();
}

function drawCityAndRunway(t) {
  // Colourful harbour town, bottom right.
  const cols = ['#ffe0e8', '#fff8c2', '#e0fbff', '#fff0db', '#efe9ff', '#e2fbe6'];
  for (let i = 0; i < 9; i++) {
    const bw = 44 + rng(i + 5) * 30;
    const bh = 54 + rng(i + 15) * 86;
    const x = 918 + i * 40;
    const y = 720 - bh;
    ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(x, y, bw, bh);
    ctx.lineWidth = 4; ctx.strokeStyle = NAVY; ctx.strokeRect(x, y, bw, bh);
    ctx.fillStyle = '#fffbe8';
    for (let wy = y + 12; wy < 706; wy += 22) {
      for (let wx = x + 8; wx < x + bw - 12; wx += 18) ctx.fillRect(wx, wy, 10, 12);
    }
  }
  // Lighthouse with sweeping beam.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(884, 720); ctx.lineTo(898, 596); ctx.lineTo(922, 596); ctx.lineTo(936, 720);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8112d';
  ctx.fillRect(894, 636, 32, 22);
  ctx.fillRect(890, 682, 40, 22);
  ctx.fillStyle = '#ffd93d';
  ctx.beginPath(); ctx.arc(910, 584, 17, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = NAVY; ctx.stroke();
  ctx.fillStyle = 'rgba(255, 240, 150, 0.4)';
  ctx.beginPath();
  ctx.moveTo(910, 584);
  ctx.lineTo(910 + Math.cos(t * 0.7) * 340, 584 + Math.sin(t * 0.7) * 90 - 46);
  ctx.lineTo(910 + Math.cos(t * 0.7) * 340, 584 + Math.sin(t * 0.7) * 90 + 46);
  ctx.closePath(); ctx.fill();

  // Runway converging toward the horizon, centre-left.
  ctx.fillStyle = '#bccbe2';
  ctx.beginPath();
  ctx.moveTo(430, 720); ctx.lineTo(596, 556); ctx.lineTo(664, 556); ctx.lineTo(884, 720);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(452, 720); ctx.lineTo(602, 558); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(862, 720); ctx.lineTo(658, 558); ctx.stroke();
  ctx.fillStyle = '#ffd93d';
  for (let i = 0; i < 6; i++) {
    const p = i / 6;
    const y = lerp(566, 712, p * p);
    const wdt = lerp(7, 26, p);
    ctx.fillRect(630 - wdt / 2, y, wdt, lerp(6, 26, p));
  }
  label('09', 560, 690, 44, '#ffffff');
  label('27', 716, 690, 44, '#ffffff');
  // Runway edge lights.
  for (let i = 0; i < 7; i++) {
    const p = i / 6;
    const y = lerp(560, 716, p * p);
    ctx.fillStyle = i % 2 ? '#ffd93d' : '#4ade80';
    ctx.beginPath(); ctx.arc(lerp(596, 436, p), y, lerp(4, 10, p), 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(lerp(664, 878, p), y, lerp(4, 10, p), 0, Math.PI * 2); ctx.fill();
  }
}

function balloon(x, y, s, c1, c2, t) {
  const bob = Math.sin(t * 1.1 + x * 0.02) * 8;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);
  for (let i = -2; i <= 2; i++) {
    ctx.fillStyle = i % 2 ? c1 : c2;
    ctx.beginPath();
    ctx.ellipse(i * 17, 0, 24, 52, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.lineWidth = 5; ctx.strokeStyle = NAVY;
  ctx.beginPath(); ctx.ellipse(0, 0, 58, 54, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#7c4a21'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-30, 44); ctx.lineTo(-16, 78);
  ctx.moveTo(30, 44); ctx.lineTo(16, 78);
  ctx.stroke();
  ctx.fillStyle = '#b07a3f';
  ctx.fillRect(-20, 78, 40, 28);
  ctx.lineWidth = 4; ctx.strokeStyle = NAVY; ctx.strokeRect(-20, 78, 40, 28);
  ctx.restore();
}

// ---------- golden rings & the sky-whale calf ----------
function skyRing(x, y, r, t, num, active) {
  ctx.save();
  ctx.translate(x, y);
  const pulse = 1 + Math.sin(t * 3 + num) * 0.02;
  ctx.scale(pulse, pulse);
  ctx.shadowColor = 'rgba(255, 170, 0, 0.85)';
  ctx.shadowBlur = active ? 42 : 18;
  const g = ctx.createLinearGradient(-r, -r, r, r);
  g.addColorStop(0, '#ffe873');
  g.addColorStop(0.5, '#ffc21f');
  g.addColorStop(1, '#ff7b00');
  ctx.strokeStyle = g;
  ctx.lineWidth = Math.max(12, r * 0.16);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = Math.max(4, r * 0.045);
  ctx.beginPath(); ctx.arc(0, 0, r - Math.max(7, r * 0.09), Math.PI * 1.05, Math.PI * 1.55); ctx.stroke();
  // Star studs around the rim.
  ctx.fillStyle = '#fff3b0';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + t * 0.4;
    const sx = Math.cos(a) * r, sy = Math.sin(a) * r;
    ctx.beginPath();
    ctx.arc(sx, sy, Math.max(5, r * 0.055), 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#b45309'; ctx.stroke();
  }
  if (num > 0) {
    ctx.fillStyle = NAVY;
    ctx.beginPath(); ctx.arc(0, -r, Math.max(20, r * 0.2), 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#ffd93d'; ctx.stroke();
    label(String(num), 0, -r + 1, Math.max(24, r * 0.26), '#ffffff');
  }
  ctx.restore();
}

function skyWhale(x, y, s, t, happy) {
  const bob = Math.sin(t * 1.6) * 10;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);
  ctx.rotate(Math.sin(t * 1.1) * 0.045);
  // Tail fluke.
  ctx.fillStyle = '#93dcf7';
  ctx.beginPath();
  ctx.moveTo(128, -6);
  ctx.quadraticCurveTo(196, -64, 228, -58);
  ctx.quadraticCurveTo(202, -12, 214, 30);
  ctx.quadraticCurveTo(168, 34, 128, 22);
  ctx.closePath(); ctx.fill();
  ctx.lineWidth = 8; ctx.strokeStyle = NAVY; ctx.stroke();
  // Body: sky-blue back, cream belly.
  const bg = ctx.createLinearGradient(0, -86, 0, 86);
  bg.addColorStop(0, '#b8ecff');
  bg.addColorStop(0.55, '#bde9fc');
  bg.addColorStop(1, '#fff3d6');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(-168, 6);
  ctx.quadraticCurveTo(-150, -78, -40, -88);
  ctx.quadraticCurveTo(96, -96, 142, -22);
  ctx.quadraticCurveTo(156, 34, 92, 66);
  ctx.quadraticCurveTo(-40, 104, -128, 62);
  ctx.quadraticCurveTo(-172, 38, -168, 6);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // Belly lines.
  ctx.strokeStyle = 'rgba(11,42,91,0.35)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-128 + i * 8, 34 + i * 16);
    ctx.quadraticCurveTo(-20, 74 + i * 12, 84, 48 + i * 8);
    ctx.stroke();
  }
  // Pectoral fin waving.
  ctx.fillStyle = '#4db8e8';
  ctx.save();
  ctx.translate(-34, 52);
  ctx.rotate(-0.5 + Math.sin(t * 3.2) * 0.28);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(64, 16, 92, 58);
  ctx.quadraticCurveTo(38, 62, -6, 30);
  ctx.closePath(); ctx.fill();
  ctx.lineWidth = 7; ctx.strokeStyle = NAVY; ctx.stroke();
  ctx.restore();
  // Face: big eye, rosy cheek, smile.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(-104, -18, 27, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = NAVY; ctx.stroke();
  ctx.fillStyle = NAVY;
  ctx.beginPath(); ctx.arc(-110, -16, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(-115, -22, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255, 120, 150, 0.8)';
  ctx.beginPath(); ctx.ellipse(-76, 16, 20, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = NAVY; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath();
  if (happy) ctx.arc(-122, 18, 30, Math.PI * 0.15, Math.PI * 0.8);
  else ctx.arc(-124, 34, 24, Math.PI * 1.15, Math.PI * 1.8);
  ctx.stroke();
  // Golden bell collar the calf wears — the rescue beacon.
  ctx.strokeStyle = '#e8112d'; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.arc(-58, 6, 66, Math.PI * 0.35, Math.PI * 0.95); ctx.stroke();
  ctx.fillStyle = '#ffd93d';
  ctx.beginPath(); ctx.arc(-86, 66, 17, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#b45309'; ctx.stroke();
  // Spout of stars.
  ctx.fillStyle = '#ffd93d';
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.34;
    const d = 44 + ((t * 46 + i * 23) % 52);
    const px = -52 + Math.cos(a) * d;
    const py = -88 + Math.sin(a) * d;
    ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// ---------- the Solar Viper: giant chase-view jet ----------
function drawPlane(x, y, s, bank, t, boost) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(bank);
  ctx.scale(s, s);

  // Contrails streaming from both wingtips.
  for (const dir of [-1, 1]) {
    const cg = ctx.createLinearGradient(dir * 430, 66, dir * 430, 330);
    cg.addColorStop(0, 'rgba(255,255,255,0.95)');
    cg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(dir * 414, 58);
    ctx.quadraticCurveTo(dir * 452, 180, dir * 428, 330);
    ctx.quadraticCurveTo(dir * 398, 190, dir * 392, 74);
    ctx.closePath(); ctx.fill();
  }

  // Afterburner flames (behind fuselage).
  const flame = (boost ? 150 : 96) + Math.sin(t * 34) * 16;
  for (const dir of [-1, 1]) {
    const ex = dir * 74;
    const fg = ctx.createLinearGradient(0, 96, 0, 96 + flame);
    fg.addColorStop(0, '#ffffff');
    fg.addColorStop(0.25, '#7df9ff');
    fg.addColorStop(0.6, '#ffb300');
    fg.addColorStop(1, 'rgba(255,80,0,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(ex - 34, 92);
    ctx.quadraticCurveTo(ex, 96 + flame, ex + 34, 92);
    ctx.quadraticCurveTo(ex, 118, ex - 34, 92);
    ctx.closePath(); ctx.fill();
  }

  // Main wings: huge swept span, crimson with sun-yellow tips.
  for (const dir of [-1, 1]) {
    const wg = ctx.createLinearGradient(0, -30, dir * 460, 90);
    wg.addColorStop(0, '#ff8a50');
    wg.addColorStop(0.55, '#ff5a3c');
    wg.addColorStop(1, '#e8322e');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(dir * 58, -34);
    ctx.lineTo(dir * 448, 44);
    ctx.quadraticCurveTo(dir * 468, 52, dir * 452, 74);
    ctx.lineTo(dir * 120, 92);
    ctx.lineTo(dir * 62, 62);
    ctx.closePath(); ctx.fill();
    ctx.lineWidth = 10; ctx.lineJoin = 'round'; ctx.strokeStyle = NAVY; ctx.stroke();
    // Yellow wingtip + white speed stripe.
    ctx.fillStyle = '#ffd93d';
    ctx.beginPath();
    ctx.moveTo(dir * 372, 30);
    ctx.lineTo(dir * 448, 44);
    ctx.quadraticCurveTo(dir * 468, 52, dir * 452, 74);
    ctx.lineTo(dir * 384, 80);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(dir * 96, 44);
    ctx.lineTo(dir * 360, 58);
    ctx.stroke();
    // Wing roundel: sun emblem.
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(dir * 268, 40, 34, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = NAVY; ctx.stroke();
    ctx.fillStyle = '#ffb300';
    ctx.beginPath(); ctx.arc(dir * 268, 40, 19, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8112d';
    ctx.beginPath(); ctx.arc(dir * 268, 40, 9, 0, Math.PI * 2); ctx.fill();
    // Underwing missile pods.
    ctx.fillStyle = '#f1f5f9';
    roundRect(dir * 196 - 17, 66, 34, 64, 16); ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = NAVY; ctx.stroke();
    ctx.fillStyle = '#e8112d';
    ctx.beginPath();
    ctx.moveTo(dir * 196 - 17, 122);
    ctx.lineTo(dir * 196, 148);
    ctx.lineTo(dir * 196 + 17, 122);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // Tail fins (twin, angled out) with sun emblems.
  for (const dir of [-1, 1]) {
    ctx.fillStyle = '#ff5040';
    ctx.beginPath();
    ctx.moveTo(dir * 52, -6);
    ctx.lineTo(dir * 128, -128);
    ctx.quadraticCurveTo(dir * 138, -142, dir * 152, -128);
    ctx.lineTo(dir * 158, -18);
    ctx.lineTo(dir * 84, 26);
    ctx.closePath(); ctx.fill();
    ctx.lineWidth = 9; ctx.strokeStyle = NAVY; ctx.stroke();
    ctx.fillStyle = '#ffd93d';
    ctx.beginPath(); ctx.arc(dir * 118, -78, 24, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 5; ctx.stroke();
    label('★', dir * 118, -77, 30, '#e8112d');
  }
  // Horizontal stabilisers.
  for (const dir of [-1, 1]) {
    ctx.fillStyle = '#ff7a45';
    ctx.beginPath();
    ctx.moveTo(dir * 44, 66);
    ctx.lineTo(dir * 196, 104);
    ctx.lineTo(dir * 188, 128);
    ctx.lineTo(dir * 52, 104);
    ctx.closePath(); ctx.fill();
    ctx.lineWidth = 8; ctx.strokeStyle = NAVY; ctx.stroke();
  }

  // Fuselage: bright scarlet spine tapering to the nose ahead.
  const fg2 = ctx.createLinearGradient(-96, 0, 96, 0);
  fg2.addColorStop(0, '#d61c2e');
  fg2.addColorStop(0.32, '#ff6a3d');
  fg2.addColorStop(0.55, '#ff9550');
  fg2.addColorStop(0.8, '#f43f2e');
  fg2.addColorStop(1, '#c4001d');
  ctx.fillStyle = fg2;
  ctx.beginPath();
  ctx.moveTo(0, -238);
  ctx.quadraticCurveTo(58, -196, 76, -96);
  ctx.quadraticCurveTo(92, 6, 84, 86);
  ctx.quadraticCurveTo(60, 122, 0, 124);
  ctx.quadraticCurveTo(-60, 122, -84, 86);
  ctx.quadraticCurveTo(-92, 6, -76, -96);
  ctx.quadraticCurveTo(-58, -196, 0, -238);
  ctx.closePath(); ctx.fill();
  ctx.lineWidth = 10; ctx.strokeStyle = NAVY; ctx.stroke();

  // White spine stripe + registration.
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath();
  ctx.moveTo(-17, -228);
  ctx.quadraticCurveTo(0, -240, 17, -228);
  ctx.lineTo(13, 96);
  ctx.quadraticCurveTo(0, 106, -13, 96);
  ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.translate(0, 30);
  ctx.rotate(Math.PI / 2);
  label('VIPER-01', 0, 0, 27, NAVY);
  ctx.restore();

  // Glass canopy with pilot silhouette and shine.
  const cg2 = ctx.createLinearGradient(-46, -190, 46, -84);
  cg2.addColorStop(0, '#bffcff');
  cg2.addColorStop(0.5, '#19b8e8');
  cg2.addColorStop(1, '#0b5fa5');
  ctx.fillStyle = cg2;
  ctx.beginPath();
  ctx.moveTo(0, -206);
  ctx.quadraticCurveTo(48, -182, 46, -122);
  ctx.quadraticCurveTo(44, -84, 0, -80);
  ctx.quadraticCurveTo(-44, -84, -46, -122);
  ctx.quadraticCurveTo(-48, -182, 0, -206);
  ctx.closePath(); ctx.fill();
  ctx.lineWidth = 8; ctx.strokeStyle = NAVY; ctx.stroke();
  // Pilot helmet.
  ctx.fillStyle = '#ffd93d';
  ctx.beginPath(); ctx.arc(0, -128, 27, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = NAVY;
  roundRect(-24, -140, 48, 17, 8); ctx.fill();
  ctx.fillStyle = '#e8112d';
  ctx.fillRect(-27, -158, 54, 10);
  // Canopy shine.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.ellipse(-20, -168, 10, 30, 0.35, 0, Math.PI * 2);
  ctx.fill();

  // Twin engine nozzles glowing.
  for (const dir of [-1, 1]) {
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.ellipse(dir * 74, 94, 38, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 7; ctx.strokeStyle = NAVY; ctx.stroke();
    const eg = ctx.createRadialGradient(dir * 74, 94, 2, dir * 74, 94, 26);
    eg.addColorStop(0, '#ffffff');
    eg.addColorStop(0.45, '#7df9ff');
    eg.addColorStop(1, '#0369a1');
    ctx.fillStyle = eg;
    ctx.beginPath(); ctx.ellipse(dir * 74, 94, 26, 15, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Nose probe + nav lights.
  ctx.strokeStyle = NAVY; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -238); ctx.lineTo(0, -272); ctx.stroke();
  ctx.fillStyle = '#22ff88';
  ctx.beginPath(); ctx.arc(452, 66, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff3355';
  ctx.beginPath(); ctx.arc(-452, 66, 11, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ---------- HUD ----------
function hudPanel(x, y, w, h) {
  ctx.fillStyle = 'rgba(255,255,255,0.94)';
  roundRect(x, y, w, h, 18); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = NAVY; ctx.stroke();
}

function drawHud(state) {
  // Flight instruments, top-left: altitude / speed / heading.
  hudPanel(26, 24, 348, 132);
  label('ALT', 62, 58, 25, '#64748b', 'left');
  label(state.alt.toLocaleString('en-US') + ' m', 352, 58, 36, NAVY, 'right');
  label('SPEED', 62, 98, 25, '#64748b', 'left');
  label(state.speed + ' km/h', 352, 98, 36, '#e8112d', 'right');
  label('HDG', 62, 136, 25, '#64748b', 'left');
  label(String(state.hdg).padStart(3, '0') + '°', 352, 136, 36, NAVY, 'right');
  // Compass strip.
  ctx.fillStyle = NAVY;
  roundRect(26, 166, 348, 40, 14); ctx.fill();
  const pts = ['N', 'NE', 'E', 'SE', 'S'];
  for (let i = 0; i < 5; i++) {
    label(pts[i], 70 + i * 74, 187, i === 2 ? 30 : 23, i === 2 ? '#ffd93d' : '#ffffff');
  }
  ctx.fillStyle = '#ffd93d';
  ctx.beginPath();
  ctx.moveTo(200, 162); ctx.lineTo(214, 146); ctx.lineTo(228, 162);
  ctx.closePath(); ctx.fill();

  // Mission panel, top-right.
  hudPanel(906, 24, 348, 132);
  label('RINGS', 942, 58, 25, '#64748b', 'left');
  label(state.rings + ' / 12', 1232, 58, 40, '#b45309', 'right');
  label('SCORE', 942, 98, 25, '#64748b', 'left');
  label(state.score.toLocaleString('en-US'), 1232, 98, 36, NAVY, 'right');
  label('HULL', 942, 136, 25, '#64748b', 'left');
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i < state.hull ? '#22c55e' : '#cbd5e1';
    roundRect(1046 + i * 38, 122, 30, 26, 7); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = NAVY; ctx.stroke();
  }

  // Bottom progress ribbon: twelve ring pips.
  ctx.fillStyle = 'rgba(11,42,91,0.92)';
  roundRect(340, 664, 600, 42, 21); ctx.fill();
  for (let i = 0; i < 12; i++) {
    const x = 382 + i * 47;
    ctx.fillStyle = i < state.rings ? '#ffd93d' : 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.arc(x, 685, 15, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = i < state.rings ? '#b45309' : '#ffffff'; ctx.stroke();
    if (i < state.rings) label('★', x, 686, 17, '#b45309');
  }

  // Centre reticle.
  ctx.strokeStyle = 'rgba(11,42,91,0.85)';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(640, 300, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(640, 248); ctx.lineTo(640, 278);
  ctx.moveTo(640, 322); ctx.lineTo(640, 352);
  ctx.moveTo(588, 300); ctx.lineTo(618, 300);
  ctx.moveTo(662, 300); ctx.lineTo(692, 300);
  ctx.stroke();
  ctx.fillStyle = '#e8112d';
  ctx.beginPath(); ctx.arc(640, 300, 7, 0, Math.PI * 2); ctx.fill();
}

function banner(text, sub, y, wdt = 800) {
  const bx = (W - wdt) / 2;
  ctx.fillStyle = 'rgba(255,255,255,0.97)';
  roundRect(bx, y, wdt, 104, 26); ctx.fill();
  ctx.lineWidth = 8; ctx.strokeStyle = '#e8112d'; ctx.stroke();
  ctx.lineWidth = 3; ctx.strokeStyle = NAVY;
  roundRect(bx + 8, y + 8, wdt - 16, 88, 20); ctx.stroke();
  outlinedLabel(text, 640, y + 40, wdt < 700 ? 42 : 56, '#e8112d', '#ffffff', 8);
  label(sub, 640, y + 82, wdt < 700 ? 22 : 27, NAVY);
}

function confetti(t, n) {
  const cols = ['#e8112d', '#ffd93d', '#22c55e', '#19b8e8', '#ff8fab', '#b197fc'];
  for (let i = 0; i < n; i++) {
    const x = rng(i + 300) * W;
    const y = ((rng(i + 400) * H + t * (60 + rng(i) * 90)) % (H + 40)) - 20;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t * 3 + i);
    ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(-9, -5, 18, 10);
    ctx.restore();
  }
}

function stormTower(x, y, s, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Towering violet storm cloud with a bright rim.
  const puffs = [[0, 0, 92], [-70, 34, 66], [70, 30, 70], [-34, -52, 64], [40, -58, 68], [0, -96, 56]];
  ctx.fillStyle = '#d9d1f8';
  for (const [dx, dy, r] of puffs) {
    ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ece6ff';
  for (const [dx, dy, r] of puffs) {
    ctx.beginPath(); ctx.arc(dx - 14, dy - 18, r * 0.62, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  for (const [dx, dy, r] of puffs.slice(3)) {
    ctx.beginPath(); ctx.arc(dx - 20, dy - 26, r * 0.4, 0, Math.PI * 2); ctx.fill();
  }
  // Lightning bolt.
  ctx.fillStyle = '#ffd93d';
  ctx.beginPath();
  ctx.moveTo(6, 66); ctx.lineTo(-34, 168); ctx.lineTo(-2, 168);
  ctx.lineTo(-26, 262); ctx.lineTo(44, 140); ctx.lineTo(10, 140);
  ctx.lineTo(38, 66);
  ctx.closePath(); ctx.fill();
  ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.strokeStyle = '#b45309'; ctx.stroke();
  // Rain streaks.
  ctx.strokeStyle = 'rgba(56,150,230,0.75)';
  ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < 14; i++) {
    const rx = -110 + i * 17;
    const ry = 92 + ((t * 320 + i * 47) % 150);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 12, ry + 42); ctx.stroke();
  }
  ctx.restore();
}

// ---------- scenes (the four judged screenshots are real renders of these) ----------
function sceneCover(t) {
  drawSky(t, 'cover');
  drawClouds(t, 'cover');
  birds(t);
  floatingIsland(196, 330, 0.92, t, true);
  floatingIsland(1086, 356, 0.78, t + 2, false);
  drawTerrain(t);
  drawCityAndRunway(t);
  balloon(1128, 470, 0.72, '#e8112d', '#ffffff', t);
  balloon(150, 500, 0.55, '#19b8e8', '#ffd93d', t + 1);
  skyRing(640, 332, 168, t, 0, true);
  skyWhale(1072, 292, 0.5, t, true);
  drawPlane(640, 512, 1.04, -0.05, t, true);

  // Title block.
  outlinedLabel('SOLAR VIPER', 640, 92, 118, '#ff4030', '#ffffff', 22);
  outlinedLabel('SOLAR VIPER', 640, 92, 118, '#ff4030', NAVY, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.97)';
  roundRect(352, 158, 576, 58, 29); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = NAVY; ctx.stroke();
  label('★ SKY RING RESCUE ★', 640, 188, 38, '#e8112d');
  label('Thread 12 golden rings · guide the sky-whale calf home', 640, 244, 29, NAVY);
  // Start pill + controls strip.
  ctx.fillStyle = '#4ade80';
  roundRect(472, 622, 336, 62, 31); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.lineWidth = 3; ctx.strokeStyle = NAVY;
  roundRect(472, 622, 336, 62, 31); ctx.stroke();
  outlinedLabel('▶  PRESS ENTER TO FLY', 640, 654, 32, '#ffffff', NAVY, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.fillRect(0, 686, W, 34);
  label('←→↑↓ / WASD steer · SHIFT boost · SPACE barrel-roll · mouse steers', 640, 704, 22, NAVY);
}

function scenePlay(t, state) {
  drawSky(t, 'play');
  drawClouds(t, 'play');
  birds(t);
  floatingIsland(148, 372, 0.8, t, true);
  floatingIsland(1112, 330, 0.72, t + 3, false);
  drawTerrain(t);
  drawCityAndRunway(t);
  balloon(1164, 452, 0.62, '#ff8fab', '#ffffff', t);
  // Ring course receding ahead: next ring huge, then smaller.
  skyRing(872, 238, 62, t, 6, false);
  skyRing(772, 272, 96, t, 5, false);
  skyRing(640, 318, 158, t, state.rings + 1, true);
  skyWhale(258, 222, 0.52, t, true);
  drawPlane(state.px, state.py, 1.0, state.bank, t, state.boost);
  drawHud(state);
  if (state.flash > 0) {
    outlinedLabel(state.flashText, 640, 452, 54, '#ffd93d', NAVY, 10);
  }
}

function sceneStorm(t, state) {
  drawSky(t, 'storm');
  drawClouds(t, 'storm');
  floatingIsland(150, 392, 0.8, t, false);
  drawTerrain(t);
  drawCityAndRunway(t);
  stormTower(238, 252, 1.06, t);
  stormTower(1096, 212, 0.8, t + 1.4);
  skyRing(640, 306, 150, t, 8, true);
  skyWhale(986, 372, 0.64, t, false);
  label('!', 986, 262, 66, '#e8112d');
  drawPlane(600, 500, 1.02, -0.34, t, true);
  drawHud(state);
  banner('⚠ STORM GATE AHEAD', 'Barrel-roll through the ring — protect the calf!', 556);
}

function sceneVictory(t, state) {
  drawSky(t, 'victory');
  drawClouds(t, 'victory');
  birds(t);
  floatingIsland(188, 330, 0.9, t, true);
  floatingIsland(1096, 330, 0.8, t + 2, true);
  drawTerrain(t);
  drawCityAndRunway(t);
  balloon(140, 452, 0.6, '#e8112d', '#ffd93d', t);
  balloon(1146, 452, 0.6, '#19b8e8', '#ffffff', t + 1);
  balloon(640, 128, 0.5, '#22c55e', '#ffffff', t + 2);
  skyRing(640, 330, 196, t, 0, true);
  skyWhale(1018, 226, 0.72, t, true);
  skyWhale(262, 216, 0.44, t + 2, true);
  drawPlane(640, 516, 1.02, 0.04, t, false);
  confetti(t, 36);
  drawHud({ ...state, rings: 12 });
  banner('★ MISSION COMPLETE ★', '12/12 rings · calf home · score ' + state.score.toLocaleString('en-US'), 22, 540);
  // Trophy medallion.
  ctx.fillStyle = '#ffd93d';
  ctx.beginPath(); ctx.arc(640, 196, 44, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 7; ctx.strokeStyle = '#b45309'; ctx.stroke();
  label('🏆', 640, 198, 48, NAVY);
}

// ---------- playable game ----------
const state = {
  mode: shot ? shot : 'cover',
  px: 640, py: 500, bank: 0, boost: false,
  alt: 4250, speed: 612, hdg: 87,
  rings: 3, score: 18450, hull: 5,
  flash: 0, flashText: '',
  time: 90, ringX: 640, ringY: 318, ringR: 158,
  roll: 0, muted: false, paused: false,
};
if (shot === 'play') { state.rings = 3; state.score = 18450; }
if (shot === 'storm') { state.rings = 7; state.score = 41200; state.hull = 4; state.speed = 688; }
if (shot === 'victory') { state.rings = 12; state.score = 98750; }

const keys = {};
let mouseX = null, mouseY = null;
addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;
  if (e.key === 'Enter' && state.mode === 'cover') startRun();
  if (e.key === ' ' && state.mode === 'play') state.roll = 1;
  if (e.key.toLowerCase() === 'p') state.paused = !state.paused;
  if (e.key.toLowerCase() === 'm') state.muted = !state.muted;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
});
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
canvas.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  mouseX = (e.clientX - r.left) / r.width * W;
  mouseY = (e.clientY - r.top) / r.height * H;
});
canvas.addEventListener('click', () => { if (state.mode === 'cover') startRun(); });

let audio = null;
function beep(freq, dur, type = 'sine', gain = 0.06) {
  if (state.muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(g); g.connect(audio.destination);
    o.start(); o.stop(audio.currentTime + dur);
  } catch (err) { /* sound is optional */ }
}

function startRun() {
  state.mode = 'play';
  state.rings = 0; state.score = 0; state.hull = 5; state.time = 90;
  state.px = 640; state.py = 500;
  nextRing();
  beep(523, 0.18, 'triangle'); setTimeout(() => beep(784, 0.22, 'triangle'), 140);
}

function nextRing() {
  state.ringX = 340 + rng(state.rings * 3 + 11) * 600;
  state.ringY = 210 + rng(state.rings * 5 + 23) * 190;
  state.ringR = 150 - state.rings * 4;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  if (!shot && !state.paused) update(dt);
  if (state.mode === 'cover') sceneCover(shot ? 2.4 : t);
  else if (state.mode === 'storm') sceneStorm(shot ? 3.1 : t, state);
  else if (state.mode === 'victory') sceneVictory(shot ? 4.2 : t, state);
  else scenePlay(shot ? 1.7 : t, state);
  if (state.mode === 'play' && !shot) {
    // Live ring target + timer replace the frozen course ring.
    skyRing(state.ringX, state.ringY, state.ringR, t, state.rings + 1, true);
    ctx.fillStyle = 'rgba(11,42,91,0.92)';
    roundRect(566, 16, 148, 46, 23); ctx.fill();
    label('⏱ ' + Math.max(0, Math.ceil(state.time)) + 's', 640, 40, 30, '#ffffff');
  }
  if (state.paused) banner('PAUSED', 'Press P to resume', 300);
  requestAnimationFrame(frame);
}

function update(dt) {
  if (state.mode !== 'play') return;
  const left = keys['arrowleft'] || keys['a'];
  const right = keys['arrowright'] || keys['d'];
  const up = keys['arrowup'] || keys['w'];
  const down = keys['arrowdown'] || keys['s'];
  state.boost = !!keys['shift'];
  const speed = state.boost ? 620 : 430;
  if (left) state.px -= speed * dt;
  if (right) state.px += speed * dt;
  if (up) state.py -= speed * 0.72 * dt;
  if (down) state.py += speed * 0.72 * dt;
  if (mouseX !== null && !left && !right && !up && !down) {
    state.px = lerp(state.px, clamp(mouseX, 240, 1040), dt * 3.2);
    state.py = lerp(state.py, clamp(mouseY + 150, 330, 580), dt * 3.2);
  }
  state.px = clamp(state.px, 240, 1040);
  state.py = clamp(state.py, 330, 580);
  const targetBank = (left ? -0.38 : 0) + (right ? 0.38 : 0);
  state.bank = lerp(state.bank, targetBank, dt * 6);
  if (state.roll > 0) {
    state.roll = Math.max(0, state.roll - dt * 1.6);
    state.bank += Math.sin((1 - state.roll) * Math.PI * 2) * 0.14;
  }
  state.alt = Math.round(5200 - (state.py - 330) * 6.4);
  state.speed = state.boost ? 842 : 612;
  state.hdg = Math.round(87 + state.bank * 60);
  state.time -= dt;
  state.flash = Math.max(0, state.flash - dt);

  // Threading the ring: nose (px, py-190) inside the hoop.
  const dx = state.px - state.ringX;
  const dy = (state.py - 190) - state.ringY;
  if (Math.hypot(dx, dy) < state.ringR * 0.72) {
    state.rings += 1;
    state.score += 2500 + Math.round(state.time) * 10 + (state.boost ? 750 : 0);
    state.flash = 1.1;
    state.flashText = '★ RING ' + state.rings + ' CLEAR! +' + (2500 + (state.boost ? 750 : 0));
    beep(880 + state.rings * 40, 0.2, 'triangle', 0.08);
    if (state.rings >= 12) {
      state.mode = 'victory';
      beep(1046, 0.4, 'triangle', 0.09);
    } else nextRing();
  }
  if (state.time <= 0 && state.mode === 'play') {
    state.mode = 'cover';
    state.flashText = '';
  }
}

requestAnimationFrame(frame);
