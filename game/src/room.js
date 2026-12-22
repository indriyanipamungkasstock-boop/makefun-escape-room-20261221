// Everything the player sees: the room, the panels, the inventory bar, the
// title and win screens. All drawing is plain canvas 2D, no images, no
// network. Each frame rebuilds the clickable hotspot list the input layer
// uses, so what you see is always what you can click.

import {
  DIAL_SYMBOLS,
  ITEMS,
  SEASONS,
  doorOpen,
  locksOpen,
} from './state.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;

// ---- small drawing helpers ------------------------------------------------

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'center', bold = false, font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function woodPanel(ctx, x, y, w, h, base, edge) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = edge;
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
}

// Draw one of the four dial symbols as a small vector pictogram.
export function drawDialGlyph(ctx, id, cx, cy, r, color) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, r * 0.12);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (id === 'moth') {
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.45, cy - r * 0.2, r * 0.5, r * 0.35, -0.5, 0, Math.PI * 2);
    ctx.ellipse(cx + r * 0.45, cy - r * 0.2, r * 0.5, r * 0.35, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.5);
    ctx.lineTo(cx, cy + r * 0.55);
    ctx.stroke();
  } else if (id === 'fox') {
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.7, cy + r * 0.5);
    ctx.lineTo(cx - r * 0.55, cy - r * 0.6);
    ctx.lineTo(cx - r * 0.15, cy - r * 0.25);
    ctx.lineTo(cx, cy - r * 0.55);
    ctx.lineTo(cx + r * 0.15, cy - r * 0.25);
    ctx.lineTo(cx + r * 0.55, cy - r * 0.6);
    ctx.lineTo(cx + r * 0.7, cy + r * 0.5);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'key') {
    ctx.beginPath();
    ctx.arc(cx - r * 0.25, cy, r * 0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.1, cy);
    ctx.lineTo(cx + r * 0.75, cy);
    ctx.moveTo(cx + r * 0.45, cy);
    ctx.lineTo(cx + r * 0.45, cy + r * 0.4);
    ctx.moveTo(cx + r * 0.7, cy);
    ctx.lineTo(cx + r * 0.7, cy + r * 0.4);
    ctx.stroke();
  } else {
    // owl: two big eyes and a beak
    ctx.beginPath();
    ctx.arc(cx - r * 0.35, cy - r * 0.1, r * 0.32, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.35, cy - r * 0.1, r * 0.32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - r * 0.35, cy - r * 0.1, r * 0.1, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.35, cy - r * 0.1, r * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.18, cy + r * 0.25);
    ctx.lineTo(cx + r * 0.18, cy + r * 0.25);
    ctx.lineTo(cx, cy + r * 0.55);
    ctx.closePath();
    ctx.fill();
  }
}

// ---- the room -------------------------------------------------------------

export function drawRoom(ctx, state, now) {
  // wall and floor
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(0, 0, VIEW_W, 520);
  ctx.fillStyle = '#2c2013';
  ctx.fillRect(0, 0, VIEW_W, 8);
  ctx.fillStyle = '#4a3421';
  ctx.fillRect(0, 520, VIEW_W, 140);
  ctx.strokeStyle = '#3a2812';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW_W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 520);
    ctx.lineTo(x - 30, 660);
    ctx.stroke();
  }
  ctx.fillStyle = '#241a10';
  ctx.fillRect(0, 514, VIEW_W, 8);

  drawRug(ctx);
  drawCoatRack(ctx, state);
  drawPainting(ctx, state);
  drawWallClock(ctx);
  drawBookshelf(ctx, state);
  drawDesk(ctx, state);
  drawDoor(ctx, state, now);
  drawMessageBar(ctx, state, now);
  drawInventory(ctx, state);
}

function drawRug(ctx) {
  ctx.fillStyle = '#5d2e2e';
  ctx.beginPath();
  ctx.ellipse(640, 622, 270, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 622, 240, 19, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(640, 622, 150, 11, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawCoatRack(ctx, state) {
  ctx.strokeStyle = '#1a120a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(105, 180);
  ctx.lineTo(105, 470);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(70, 200);
  ctx.lineTo(140, 200);
  ctx.stroke();
  // the coat
  ctx.fillStyle = state.coatSearched ? '#2f4a33' : '#3d5c40';
  ctx.beginPath();
  ctx.moveTo(105, 190);
  ctx.lineTo(78, 215);
  ctx.lineTo(70, 400);
  ctx.lineTo(140, 400);
  ctx.lineTo(132, 215);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#24382a';
  ctx.fillRect(88, 215, 34, 185);
  if (!state.coatSearched) {
    text(ctx, '!', 105, 172, 26, '#e8d9a8', 'center', true);
  }
  text(ctx, 'COAT', 105, 492, 13, '#b9a888');
}

function drawPainting(ctx, state) {
  // gilded frame
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(205, 75, 240, 200);
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(213, 83, 224, 184);
  // canvas: a dark portrait, the clockmaker with his pocket watch
  ctx.fillStyle = '#1d2b3a';
  ctx.fillRect(221, 91, 208, 168);
  ctx.fillStyle = '#d8c9a0';
  ctx.beginPath();
  ctx.arc(325, 165, 34, 0, Math.PI * 2);
  ctx.fill(); // face
  ctx.fillStyle = '#e8e0c8';
  ctx.beginPath();
  ctx.moveTo(325, 199);
  ctx.lineTo(285, 259);
  ctx.lineTo(365, 259);
  ctx.closePath();
  ctx.fill(); // shoulders
  ctx.fillStyle = '#8a6a2a';
  ctx.beginPath();
  ctx.arc(352, 225, 17, 0, Math.PI * 2);
  ctx.fill(); // the pocket watch, showing 3:47
  ctx.strokeStyle = '#1d2b3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(352, 225);
  ctx.lineTo(352 + 10, 225);
  ctx.moveTo(352, 225);
  ctx.lineTo(352 - 3, 225 + 11);
  ctx.stroke();
  // brass plaque beneath
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(265, 283, 120, 22);
  text(ctx, 'wound daily at 3:47', 325, 294, 12, '#241a10', 'center', true);
  text(ctx, 'PAINTING', 325, 322, 13, '#b9a888');
}

function drawWallClock(ctx) {
  // the great clock, stopped at 3:47 — the clue, hiding in plain sight
  ctx.fillStyle = '#5a3d1e';
  ctx.beginPath();
  ctx.arc(640, 165, 82, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.arc(640, 165, 68, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(640 + Math.sin(a) * 58, 165 - Math.cos(a) * 58);
    ctx.lineTo(640 + Math.sin(a) * 64, 165 - Math.cos(a) * 64);
    ctx.stroke();
  }
  // hands frozen at 3:47
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(640, 165);
  ctx.lineTo(640 + 34, 165);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 165);
  ctx.lineTo(640 - 10, 165 + 46);
  ctx.stroke();
  ctx.fillStyle = '#241a10';
  ctx.beginPath();
  ctx.arc(640, 165, 5, 0, Math.PI * 2);
  ctx.fill();
  // case and pendulum
  ctx.fillStyle = '#5a3d1e';
  ctx.fillRect(600, 245, 80, 130);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(612, 255, 56, 110);
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 260);
  ctx.lineTo(640, 330);
  ctx.stroke();
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.arc(640, 342, 12, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'THE GREAT CLOCK — STOPPED AT 3:47', 640, 398, 13, '#b9a888');
}

function drawBookshelf(ctx, state) {
  ctx.fillStyle = '#4a2f18';
  ctx.fillRect(1090, 100, 170, 470);
  ctx.fillStyle = '#5d3d20';
  for (let s = 0; s < 4; s++) {
    ctx.fillRect(1100, 110 + s * 112, 150, 100);
  }
  // rows of plain books
  const tones = ['#7a4a3a', '#4a5a6a', '#5a6a4a', '#6a5a3a'];
  for (let s = 0; s < 4; s++) {
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = tones[(s + i) % tones.length];
      ctx.fillRect(1106 + i * 24, 122 + s * 112, 19, 88);
    }
  }
  // the four season books, middle shelf, labelled and proud
  const shelfY = 334;
  SEASONS.forEach((season, i) => {
    const x = 1108 + i * 36;
    ctx.fillStyle = season.color;
    ctx.fillRect(x, shelfY, 30, 76);
    ctx.fillStyle = '#1c150f';
    ctx.save();
    ctx.translate(x + 15, shelfY + 38);
    ctx.rotate(-Math.PI / 2);
    text(ctx, season.label, 0, 0, 11, '#f2ead0', 'center', true);
    ctx.restore();
  });
  if (state.booksSolved) {
    // the hidden compartment, swung open
    ctx.fillStyle = '#1c150f';
    ctx.fillRect(1106, 446, 138, 60);
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(1106, 446, 138, 6);
    if (!state.cardTaken) text(ctx, '✦ card inside ✦', 1175, 476, 13, '#e8d9a8', 'center', true);
  }
  text(ctx, 'BOOKSHELF', 1175, 592, 13, '#b9a888');
}

function drawDesk(ctx, state) {
  // desk body
  ctx.fillStyle = '#5d3d20';
  ctx.fillRect(170, 430, 370, 26);
  ctx.fillStyle = '#4a2f18';
  ctx.fillRect(180, 456, 350, 150);
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(180, 456, 14, 150);
  ctx.fillRect(516, 456, 14, 150);
  // drawer front
  const drawerOpen = state.drawerOpen;
  ctx.fillStyle = drawerOpen ? '#2a1c0e' : '#6a4526';
  ctx.fillRect(230, 480, 250, 64);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.strokeRect(230, 480, 250, 64);
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.arc(355, 512, 8, 0, Math.PI * 2);
  ctx.fill();
  if (drawerOpen) {
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(240, 490, 230, 44);
    ctx.fillStyle = '#241a10';
    if (!state.pack.includes('tornNote')) text(ctx, 'a torn note', 300, 512, 13, '#241a10', 'center', true);
    if (!state.pack.includes('brassGear')) text(ctx, 'a brass gear', 420, 512, 13, '#241a10', 'center', true);
  }
  // candle and inkwell on top
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(490, 396, 12, 34);
  ctx.fillStyle = '#e8a83a';
  ctx.beginPath();
  ctx.arc(496, 390, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a10';
  ctx.fillRect(200, 408, 26, 22);
  text(ctx, 'DESK — THE DRAWER', 355, 628, 13, '#b9a888');
}

function drawDoor(ctx, state, now) {
  const open = doorOpen(state);
  // frame
  ctx.fillStyle = '#2a1c0e';
  ctx.fillRect(790, 110, 230, 500);
  // door leaf
  ctx.fillStyle = open ? '#1c150f' : '#6a4526';
  ctx.fillRect(806, 126, 198, 478);
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 3;
  ctx.strokeRect(826, 150, 158, 180);
  ctx.strokeRect(826, 360, 158, 220);
  if (open) {
    // warm light spilling out
    ctx.fillStyle = '#f2d98a';
    ctx.fillRect(830, 150, 150, 430);
    ctx.fillStyle = '#7a5a1a';
    text(ctx, 'FREEDOM', 905, 370, 22, '#7a5a1a', 'center', true);
  }
  // the brass dial on the door
  const dialX = 905;
  const dialY = 430;
  ctx.fillStyle = '#8a6a2a';
  ctx.beginPath();
  ctx.arc(dialX, dialY, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2c14';
  ctx.beginPath();
  ctx.arc(dialX, dialY, 34, 0, Math.PI * 2);
  ctx.fill();
  drawDialGlyph(ctx, DIAL_SYMBOLS[state.dialSymbol].id, dialX, dialY, 18, '#e8d9a8');
  text(ctx, 'DIAL', dialX, dialY + 58, 12, '#b9a888');
  // handle
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.arc(982, 380, 9, 0, Math.PI * 2);
  ctx.fill();
  // the three locks, above the door
  const locks = [
    { ok: state.boltReleased, label: 'BOLT' },
    { ok: state.keypadSolved, label: 'CODE' },
    { ok: state.dialSolved, label: 'DIAL' },
  ];
  locks.forEach((lock, i) => {
    const x = 830 + i * 75;
    const y = 100;
    ctx.fillStyle = lock.ok ? '#4a7a3a' : '#7a2a2a';
    rr(ctx, x, y, 58, 26, 6);
    ctx.fill();
    text(ctx, `${lock.ok ? '✓' : '✕'} ${lock.label}`, x + 29, y + 14, 12, '#f2ead0', 'center', true);
  });
  text(ctx, `THE DOOR — ${locksOpen(state)} OF 3 LOCKS OPEN`, 905, 628, 13, '#e8d9a8', 'center', true);
  // keypad on the wall beside the door
  ctx.fillStyle = '#241a10';
  ctx.fillRect(1030, 300, 52, 84);
  ctx.fillStyle = '#3a2c14';
  ctx.fillRect(1036, 306, 40, 72);
  ctx.fillStyle = state.keypadSolved ? '#4a7a3a' : '#c9a86a';
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      ctx.beginPath();
      ctx.arc(1044 + c * 12, 318 + r * 14, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  text(ctx, 'KEYPAD', 1056, 400, 12, '#b9a888');
  if (now < state.shakeUntil) {
    ctx.fillStyle = 'rgba(200,40,40,0.12)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}

// ---- message bar, inventory, hint button ----------------------------------

export function drawMessageBar(ctx, state, now) {
  ctx.fillStyle = 'rgba(20,14,8,0.82)';
  ctx.fillRect(0, 640, VIEW_W, 20);
  const shown = now < state.messageUntil || state.screen !== 'room' ? state.message : '';
  if (shown) text(ctx, shown, VIEW_W / 2, 650, 14, '#e8d9a8');
}

export function drawInventory(ctx, state) {
  ctx.fillStyle = '#1c150f';
  ctx.fillRect(0, 660, VIEW_W, 60);
  ctx.fillStyle = '#3a2c14';
  ctx.fillRect(0, 660, VIEW_W, 3);
  text(ctx, 'INVENTORY', 60, 690, 13, '#b9a888', 'left', true);
  state.pack.forEach((id, i) => {
    const item = ITEMS[id];
    const x = 130 + i * 130;
    const y = 668;
    ctx.fillStyle = '#2c2013';
    rr(ctx, x, y, 120, 44, 8);
    ctx.fill();
    ctx.strokeStyle = '#8a6a2a';
    ctx.lineWidth = 2;
    rr(ctx, x, y, 120, 44, 8);
    ctx.stroke();
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.arc(x + 20, y + 22, 13, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, item.mark, x + 20, y + 23, 15, '#241a10', 'center', true);
    text(ctx, item.name.toUpperCase(), x + 40, y + 16, 12, '#f2ead0', 'left', true);
    text(ctx, 'click to read', x + 40, y + 32, 10, '#b9a888', 'left');
  });
  if (state.pack.length === 0) {
    text(ctx, '— empty — search the room —', 200, 690, 13, '#8a7a5a', 'left');
  }
}

export function drawHintButton(ctx, state, available) {
  const x = 1150;
  const y = 12;
  ctx.fillStyle = available ? '#7a5a1a' : '#3a2c14';
  rr(ctx, x, y, 118, 32, 8);
  ctx.fill();
  ctx.strokeStyle = available ? '#e8d9a8' : '#8a6a2a';
  ctx.lineWidth = 2;
  rr(ctx, x, y, 118, 32, 8);
  ctx.stroke();
  text(ctx, available ? 'HINT READY — H' : 'HINT — H', x + 59, y + 17, 13, '#f2ead0', 'center', true);
}

// ---- panels ---------------------------------------------------------------

function panelShell(ctx, title) {
  ctx.fillStyle = 'rgba(10,6,3,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#2c2013';
  rr(ctx, 290, 110, 700, 440, 14);
  ctx.fill();
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 3;
  rr(ctx, 290, 110, 700, 440, 14);
  ctx.stroke();
  ctx.fillStyle = '#3a2c14';
  ctx.fillRect(290, 110, 700, 44);
  text(ctx, title, 640, 133, 20, '#e8d9a8', 'center', true);
  // close button
  ctx.fillStyle = '#7a2a2a';
  rr(ctx, 940, 118, 36, 28, 6);
  ctx.fill();
  text(ctx, '✕', 958, 133, 16, '#f2ead0', 'center', true);
}

export function drawPanel(ctx, state, now) {
  const panel = state.panel;
  if (!panel) return;
  if (panel === 'drawer') {
    panelShell(ctx, 'THE DESK DRAWER');
    text(ctx, 'Inside the drawer, wrapped in oilcloth:', 640, 190, 16, '#e8d9a8');
    drawDrawerItem(ctx, state, 'tornNote', 400, 260, 'TORN NOTE', '“The shelves turn with the seasons.”');
    drawDrawerItem(ctx, state, 'brassGear', 760, 260, 'BRASS GEAR', 'A toothed wheel, sized for a dial.');
    text(ctx, 'Click an item to take it. Esc to close.', 640, 500, 14, '#b9a888');
  } else if (panel === 'books') {
    panelShell(ctx, 'THE BOOKSHELF — FOUR SEASONS');
    text(ctx, 'Four books, one for each season. Press them in the order the note names.', 640, 190, 15, '#e8d9a8');
    SEASONS.forEach((season, i) => {
      const x = 360 + i * 150;
      const pressed = state.booksProgress.includes(season.id);
      ctx.fillStyle = season.color;
      rr(ctx, x, 230, 120, 190, 8);
      ctx.fill();
      if (pressed) {
        ctx.strokeStyle = '#f2ead0';
        ctx.lineWidth = 4;
        rr(ctx, x, 230, 120, 190, 8);
        ctx.stroke();
      }
      ctx.save();
      ctx.translate(x + 60, 325);
      ctx.rotate(-Math.PI / 2);
      text(ctx, season.label, 0, 0, 18, '#1c150f', 'center', true);
      ctx.restore();
    });
    if (state.booksSolved) {
      text(ctx, 'The compartment is open — a card waits inside. Click it to take it.', 640, 470, 15, '#e8d9a8');
      drawOwlCardSlot(ctx, state);
    } else if (state.booksProgress.length > 0) {
      text(ctx, `So far: ${state.booksProgress.join(' → ').toUpperCase()}`, 640, 470, 15, '#e8d9a8');
    }
  } else if (panel === 'keypad') {
    panelShell(ctx, 'THE KEYPAD');
    text(ctx, 'Four digits. The master winds his clock at a certain hour…', 640, 190, 15, '#e8d9a8');
    ctx.fillStyle = '#1c150f';
    rr(ctx, 520, 220, 240, 56, 8);
    ctx.fill();
    const shown = state.keypadEntry.padEnd(4, '–').split('').join('  ');
    text(ctx, shown, 640, 249, 30, '#e8d9a8', 'center', true, 'monospace');
    const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
    digits.forEach((d, i) => {
      const x = 520 + (i % 3) * 84;
      const y = 296 + Math.floor(i / 3) * 62;
      ctx.fillStyle = '#3a2c14';
      rr(ctx, x, y, 72, 50, 8);
      ctx.fill();
      ctx.strokeStyle = '#8a6a2a';
      ctx.lineWidth = 2;
      rr(ctx, x, y, 72, 50, 8);
      ctx.stroke();
      text(ctx, d, x + 36, y + 26, 20, '#f2ead0', 'center', true);
    });
  } else if (panel === 'dial') {
    panelShell(ctx, 'THE BRASS DIAL');
    if (!state.gearInstalled) {
      text(ctx, 'The dial is frozen — a gear is missing from its heart.', 640, 200, 16, '#e8d9a8');
      text(ctx, 'The drawer held a brass gear. Fit it, and the dial will turn.', 640, 235, 15, '#b9a888');
      ctx.fillStyle = '#7a5a1a';
      rr(ctx, 520, 300, 240, 54, 10);
      ctx.fill();
      text(ctx, 'FIT THE BRASS GEAR', 640, 328, 16, '#f2ead0', 'center', true);
    } else {
      text(ctx, 'Click the dial to turn it. The card names the right symbol.', 640, 195, 15, '#e8d9a8');
      const cx = 640;
      const cy = 360;
      ctx.fillStyle = '#8a6a2a';
      ctx.beginPath();
      ctx.arc(cx, cy, 118, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a2c14';
      ctx.beginPath();
      ctx.arc(cx, cy, 98, 0, Math.PI * 2);
      ctx.fill();
      DIAL_SYMBOLS.forEach((sym, i) => {
        const a = (i / DIAL_SYMBOLS.length) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.sin(a) * 66;
        const y = cy - Math.cos(a) * 66;
        const active = state.dialSymbol === i;
        if (active) {
          ctx.fillStyle = '#c9a86a';
          ctx.beginPath();
          ctx.arc(x, y, 26, 0, Math.PI * 2);
          ctx.fill();
        }
        drawDialGlyph(ctx, sym.id, x, y, 15, active ? '#241a10' : '#e8d9a8');
        const lx = cx + Math.sin(a) * 132;
        const ly = cy - Math.cos(a) * 132;
        text(ctx, sym.label, lx, ly, 13, active ? '#e8d9a8' : '#b9a888', 'center', true);
      });
      drawDialGlyph(ctx, DIAL_SYMBOLS[state.dialSymbol].id, cx, cy, 30, '#e8d9a8');
      text(ctx, `NOW: ${DIAL_SYMBOLS[state.dialSymbol].label}`, cx, cy + 150, 16, '#e8d9a8', 'center', true);
    }
  } else if (panel === 'note') {
    panelShell(ctx, 'THE TORN NOTE');
    ctx.fillStyle = '#e8dcc0';
    rr(ctx, 390, 200, 500, 220, 6);
    ctx.fill();
    text(ctx, '“The shelves turn', 640, 260, 22, '#241a10', 'center', false, 'Georgia, serif');
    text(ctx, 'with the seasons:', 640, 292, 22, '#241a10');
    text(ctx, 'SPRING, SUMMER,', 640, 330, 22, '#241a10', 'center', true);
    text(ctx, 'AUTUMN, WINTER.”', 640, 362, 22, '#241a10', 'center', true);
    text(ctx, '— A.', 820, 400, 18, '#241a10', 'center', false, 'Georgia, serif');
  } else if (panel === 'card') {
    panelShell(ctx, 'THE OWL CARD');
    ctx.fillStyle = '#1d2b3a';
    rr(ctx, 440, 190, 400, 240, 10);
    ctx.fill();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 3;
    rr(ctx, 440, 190, 400, 240, 10);
    ctx.stroke();
    drawDialGlyph(ctx, 'owl', 640, 290, 46, '#e8d9a8');
    text(ctx, '“The owl watches', 640, 370, 20, '#e8d9a8');
    text(ctx, 'at midnight.”', 640, 398, 20, '#e8d9a8');
  } else if (panel === 'painting') {
    panelShell(ctx, 'MASTER ANSELM’S PORTRAIT');
    text(ctx, 'The clockmaker holds his pocket watch up to the light.', 640, 190, 16, '#e8d9a8');
    text(ctx, 'Its hands read 3:47 — and the plaque beneath says', 640, 222, 16, '#e8d9a8');
    text(ctx, 'he wound his clock daily at 3:47.', 640, 254, 16, '#e8d9a8');
    ctx.fillStyle = '#8a6a2a';
    ctx.beginPath();
    ctx.arc(640, 360, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath();
    ctx.arc(640, 360, 50, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#241a10';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(640, 360);
    ctx.lineTo(640 + 26, 360);
    ctx.moveTo(640, 360);
    ctx.lineTo(640 - 8, 360 + 34);
    ctx.stroke();
    text(ctx, '3 : 47', 640, 450, 26, '#e8d9a8', 'center', true, 'monospace');
    text(ctx, 'Four digits for a keypad, perhaps?', 640, 492, 15, '#b9a888');
  }
}

function drawDrawerItem(ctx, state, itemId, cx, y, label, blurb) {
  const taken = state.pack.includes(itemId);
  ctx.fillStyle = taken ? '#3a2c14' : '#e8dcc0';
  rr(ctx, cx - 110, y, 220, 150, 8);
  ctx.fill();
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 2;
  rr(ctx, cx - 110, y, 220, 150, 8);
  ctx.stroke();
  text(ctx, taken ? '— taken —' : label, cx, y + 40, 16, taken ? '#8a7a5a' : '#241a10', 'center', true);
  text(ctx, blurb, cx, y + 80, 12, taken ? '#8a7a5a' : '#5a4a30');
  text(ctx, taken ? '' : 'click to take', cx, y + 120, 12, '#8a6a2a');
}

function drawOwlCardSlot(ctx, state) {
  const x = 580;
  const y = 486;
  ctx.fillStyle = state.cardTaken ? '#3a2c14' : '#1d2b3a';
  rr(ctx, x, y, 120, 44, 8);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  rr(ctx, x, y, 120, 44, 8);
  ctx.stroke();
  drawDialGlyph(ctx, 'owl', x + 22, y + 22, 12, '#e8d9a8');
  text(ctx, state.cardTaken ? 'CARD TAKEN' : 'OWL CARD', x + 70, y + 23, 13, '#e8d9a8', 'center', true);
}

// ---- title and win screens -------------------------------------------------

export function drawTitle(ctx, state) {
  drawRoom(ctx, state, 0);
  ctx.fillStyle = 'rgba(10,6,3,0.78)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'THE CLOCKMAKER’S STUDY', 640, 190, 52, '#e8d9a8', 'center', true);
  text(ctx, 'an escape room', 640, 240, 24, '#c9a86a');
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(440, 275);
  ctx.lineTo(840, 275);
  ctx.stroke();
  text(ctx, 'You wake locked inside a clockmaker’s study.', 640, 320, 19, '#f2ead0');
  text(ctx, 'One room. Three locks on the door. A chain of clues hiding in plain sight.', 640, 352, 19, '#f2ead0');
  text(ctx, 'Search the coat. Open the desk. Read the painting. Turn the dial.', 640, 384, 19, '#f2ead0');
  ctx.fillStyle = '#7a5a1a';
  rr(ctx, 490, 430, 300, 56, 10);
  ctx.fill();
  ctx.strokeStyle = '#e8d9a8';
  ctx.lineWidth = 2;
  rr(ctx, 490, 430, 300, 56, 10);
  ctx.stroke();
  text(ctx, 'CLICK TO ENTER THE STUDY', 640, 459, 18, '#f2ead0', 'center', true);
  text(ctx, 'Mouse to look and take · Esc closes a panel · H hints when you stall · R restarts', 640, 530, 14, '#b9a888');
}

export function drawWin(ctx, state) {
  drawRoom(ctx, state, 0);
  ctx.fillStyle = 'rgba(10,6,3,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'YOU ESCAPED!', 640, 220, 56, '#e8d9a8', 'center', true);
  text(ctx, 'The door swings open onto the cold morning street.', 640, 275, 20, '#f2ead0');
  const secs = Math.floor(state.wonAtMs / 1000);
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  text(ctx, `Time in the study: ${mm}:${ss}   ·   Locks opened: 3 of 3   ·   Hints used: ${state.hintLevel}`, 640, 330, 18, '#c9a86a');
  text(ctx, 'The clockmaker’s study keeps its secrets — but not you.', 640, 380, 17, '#b9a888');
  text(ctx, 'Press R to play again', 640, 440, 15, '#b9a888');
}

// ---- hotspot lists ----------------------------------------------------------

export function roomHotspots(state) {
  const list = [];
  const add = (x, y, w, h, action, label) => list.push({ x, y, w, h, action, label });
  add(60, 170, 90, 240, 'coat', 'Coat');
  add(205, 75, 240, 250, 'painting', 'Painting');
  add(558, 83, 164, 300, 'clock', 'Wall clock');
  add(1090, 100, 170, 470, 'books', 'Bookshelf');
  add(170, 430, 370, 180, 'desk', 'Desk');
  add(790, 110, 230, 500, 'door', 'Door');
  add(861, 386, 88, 88, 'dial', 'Dial');
  add(1030, 290, 56, 100, 'keypad', 'Keypad');
  add(1150, 12, 118, 32, 'hint', 'Hint');
  // inventory items are clickable to read them
  state.pack.forEach((id, i) => {
    add(130 + i * 130, 668, 120, 44, `item:${id}`, ITEMS[id].name);
  });
  return list;
}

export function panelHotspots(state) {
  const list = [];
  const add = (x, y, w, h, action, label) => list.push({ x, y, w, h, action, label });
  add(940, 118, 36, 28, 'close', 'Close');
  if (state.panel === 'drawer') {
    if (!state.pack.includes('tornNote')) add(290, 260, 220, 150, 'take:tornNote', 'Torn note');
    if (!state.pack.includes('brassGear')) add(650, 260, 220, 150, 'take:brassGear', 'Brass gear');
  } else if (state.panel === 'books') {
    SEASONS.forEach((season, i) => {
      add(360 + i * 150, 230, 120, 190, `book:${season.id}`, season.label);
    });
    if (state.booksSolved && !state.cardTaken) add(580, 486, 120, 44, 'take:owlCard', 'Owl card');
  } else if (state.panel === 'keypad') {
    const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
    digits.forEach((d, i) => {
      const x = 520 + (i % 3) * 84;
      const y = 296 + Math.floor(i / 3) * 62;
      add(x, y, 72, 50, `key:${d}`, `Key ${d}`);
    });
  } else if (state.panel === 'dial') {
    if (!state.gearInstalled) add(520, 300, 240, 54, 'installGear', 'Fit gear');
    else add(522, 242, 236, 236, 'turnDial', 'Turn dial');
  }
  return list;
}
