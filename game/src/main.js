// Entry point: the loop, the input, and the shot presets the screenshots
// use. A shot preset (?shot=start|play|dial|end) puts the game into a real,
// reachable state — the same states a player reaches by playing — so the
// screenshots are honest renders of the game.

import { clickSound, ensureAudio, winSound } from './audio.js';
import { HINT_STALL_MS, hintAvailable, nextHint } from './hints.js';
import {
  examinePainting,
  installGear,
  pressBook,
  pressKeypad,
  readCard,
  readNote,
  searchCoat,
  takeFromDrawer,
  takeOwlCard,
  tryDoor,
  tryDrawer,
  turnDial,
} from './puzzles.js';
import {
  VIEW_H,
  VIEW_W,
  drawHintButton,
  drawMessageBar,
  drawPanel,
  drawRoom,
  drawTitle,
  drawWin,
  panelHotspots,
  roomHotspots,
} from './room.js';
import {
  doorOpen,
  freshState,
  say,
} from './state.js';

const canvas = document.getElementById('room');
const ctx = canvas.getContext('2d');

let state = freshState();
let hotspots = [];
let shotMode = null;

function nowMs() {
  return performance.now();
}

function startGame() {
  state.screen = 'room';
  state.startedAt = nowMs();
  state.lastProgressAt = state.startedAt;
  say(state, 'You wake on the rug. The door is locked — three locks, one room, one way out.', nowMs(), 9000);
}

function restart() {
  state = freshState();
  startGame();
}

// ---- shot presets ----------------------------------------------------------

function applyShot(name) {
  shotMode = name;
  startGame();
  const now = nowMs();
  if (name === 'start') {
    state.screen = 'title';
  } else if (name === 'play') {
    // mid-game: key found, drawer open, note and gear in hand, room in view
    state.coatSearched = true;
    state.pack.push('brassKey');
    state.drawerUnlocked = true;
    state.drawerOpen = true;
    state.pack.push('tornNote', 'brassGear');
    state.gearTaken = true;
    state.noteRead = true;
    state.panel = null;
    state.message = 'The drawer gives up a torn note and a brass gear.';
    state.messageUntil = now + 30000;
  } else if (name === 'dial') {
    // late game: only the dial remains, panel open on the OWL
    state.coatSearched = true;
    state.pack.push('brassKey', 'tornNote', 'brassGear', 'owlCard');
    state.drawerUnlocked = true;
    state.drawerOpen = true;
    state.gearTaken = true;
    state.gearInstalled = true;
    state.booksSolved = true;
    state.boltReleased = true;
    state.keypadSolved = true;
    state.cardTaken = true;
    state.cardRead = true;
    state.dialSymbol = 3; // OWL
    state.dialSolved = true;
    state.panel = 'dial';
    state.message = 'The dial settles on the OWL. The third lock falls open.';
    state.messageUntil = now + 30000;
  } else if (name === 'end') {
    state.coatSearched = true;
    state.pack.push('brassKey', 'tornNote', 'brassGear', 'owlCard');
    state.drawerUnlocked = true;
    state.drawerOpen = true;
    state.gearTaken = true;
    state.gearInstalled = true;
    state.booksSolved = true;
    state.boltReleased = true;
    state.keypadSolved = true;
    state.cardTaken = true;
    state.dialSolved = true;
    state.dialSymbol = 3;
    state.screen = 'won';
    state.wonAtMs = 247000;
    state.hintLevel = 1;
    state.elapsedMs = 247000;
    state.message = 'You escaped the study!';
    state.messageUntil = now + 30000;
  }
  state.lastProgressAt = now;
}

// ---- input -----------------------------------------------------------------

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function hit(list, x, y) {
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) return h;
  }
  return null;
}

function useHint() {
  const now = nowMs();
  if (!hintAvailable(state, now)) {
    say(state, 'No hint yet — the room has to stall first. Keep looking.', now, 5000);
    return;
  }
  state.hintLevel += 1;
  state.hintReady = false;
  state.lastProgressAt = now;
  clickSound();
  say(state, `Hint: ${nextHint(state)}`, now, 12000);
}

function handleAction(action) {
  const now = nowMs();
  ensureAudio();
  if (state.screen === 'title') {
    clickSound();
    startGame();
    return;
  }
  if (state.screen === 'won') return;

  if (state.panel) {
    if (action === 'close') {
      state.panel = null;
      clickSound();
      return;
    }
    if (action.startsWith('take:')) {
      const item = action.slice(5);
      if (item === 'owlCard') takeOwlCard(state, now);
      else takeFromDrawer(state, item, now);
      return;
    }
    if (action.startsWith('book:')) {
      pressBook(state, action.slice(5), now);
      return;
    }
    if (action.startsWith('key:')) {
      const key = action.slice(4);
      if (key === 'C' || key === '⌫') {
        state.keypadEntry = '';
        clickSound();
      } else {
        pressKeypad(state, key, now);
      }
      return;
    }
    if (action === 'installGear') {
      installGear(state, now);
      return;
    }
    if (action === 'turnDial') {
      turnDial(state, now);
      return;
    }
    return;
  }

  switch (action) {
    case 'coat':
      searchCoat(state, now);
      break;
    case 'desk':
      tryDrawer(state, now);
      break;
    case 'books':
      state.panel = 'books';
      clickSound();
      break;
    case 'painting':
      examinePainting(state, now);
      break;
    case 'keypad':
      state.panel = 'keypad';
      clickSound();
      break;
    case 'dial':
      state.panel = 'dial';
      clickSound();
      break;
    case 'door':
      if (doorOpen(state)) {
        tryDoor(state, now);
        if (state.screen === 'won') winSound();
      } else {
        // clicking the door itself tries it; the dial is the separate target
        tryDoor(state, now);
      }
      break;
    case 'clock':
      say(state, 'The great clock has stopped at 3:47. Odd — it was wound this morning.', now, 7000);
      clickSound();
      break;
    case 'hint':
      useHint();
      break;
    default:
      if (action.startsWith('item:')) {
        const id = action.slice(5);
        if (id === 'tornNote') readNote(state, now);
        else if (id === 'owlCard') readCard(state, now);
        else say(state, `${itemName(id)} — ${itemBlurb(id)}`, now, 6000);
      }
      break;
  }
}

function itemName(id) {
  return { brassKey: 'Brass Key', tornNote: 'Torn Note', brassGear: 'Brass Gear', owlCard: 'Owl Card' }[id] || id;
}

function itemBlurb(id) {
  return {
    brassKey: 'Small, warm, and recently oiled.',
    tornNote: '“The shelves turn with the seasons.”',
    brassGear: 'A toothed wheel, sized for a dial.',
    owlCard: '“The owl watches at midnight.”',
  }[id] || '';
}

canvas.addEventListener('click', (event) => {
  const p = canvasPoint(event);
  const spot = hit(hotspots, p.x, p.y);
  if (!spot) {
    if (state.screen === 'title') handleAction('title');
    return;
  }
  handleAction(spot.action);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (state.panel) {
      state.panel = null;
      clickSound();
    }
  } else if (event.key === 'h' || event.key === 'H') {
    if (state.screen === 'room') useHint();
  } else if (event.key === 'r' || event.key === 'R') {
    restart();
  } else if (event.key === 'Enter' && state.screen === 'title') {
    startGame();
  }
});

// ---- the loop --------------------------------------------------------------

function frame() {
  const now = nowMs();
  if (state.screen === 'room') {
    state.elapsedMs = now - state.startedAt;
    if (!state.hintReady && now - state.lastProgressAt >= HINT_STALL_MS) {
      state.hintReady = true;
    }
  }
  hotspots = [];
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (state.screen === 'title') {
    drawTitle(ctx, state);
  } else if (state.screen === 'won') {
    drawWin(ctx, state);
  } else {
    drawRoom(ctx, state, now);
    drawMessageBar(ctx, state, now);
    drawHintButton(ctx, state, hintAvailable(state, now));
    hotspots = roomHotspots(state);
    if (state.panel) {
      drawPanel(ctx, state, now);
      hotspots = hotspots.concat(panelHotspots(state));
    }
  }
  if (!window.__shotReady) window.__shotReady = true;
  requestAnimationFrame(frame);
}

// ---- boot ------------------------------------------------------------------

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  applyShot(shot);
} else {
  state.screen = 'title';
}
requestAnimationFrame(frame);
