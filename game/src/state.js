// The whole game state lives here: flags, inventory, locks, timer, hints.
// Every puzzle reads and writes this one object, so a saved or preset state
// is just a different set of flags on the same shape.

export const LOCK_COUNT = 3;

export function freshState() {
  return {
    // flow
    screen: 'title', // 'title' | 'room' | 'won'
    panel: null, // null | 'drawer' | 'books' | 'keypad' | 'dial' | 'note' | 'card' | 'painting'
    startedAt: 0,
    elapsedMs: 0,
    wonAtMs: 0,

    // inventory: array of item ids, in the order found
    pack: [],

    // world flags
    coatSearched: false,
    drawerUnlocked: false,
    drawerOpen: false,
    noteRead: false,
    gearTaken: false,
    gearInstalled: false,
    booksSolved: false,
    booksProgress: [], // season ids pressed so far, in order
    booksWrong: 0,
    cardTaken: false,
    cardRead: false,
    paintingExamined: false,

    // the door's three locks
    boltReleased: false, // bookshelf mechanism
    keypadSolved: false,
    dialSolved: false,
    dialSymbol: 0, // index into DIAL_SYMBOLS
    keypadEntry: '',

    // feedback
    message: 'You wake on the rug. The door is locked — three locks, one room, one way out.',
    messageUntil: 0,
    hintLevel: 0, // 0 = none given yet
    lastProgressAt: 0, // ms timestamp of the last solved step (drives hint availability)
    hintReady: false,
    shakeUntil: 0,
    flash: null, // { kind: 'good'|'bad', until }
  };
}

export const SEASONS = [
  { id: 'spring', label: 'SPRING', color: '#7fae62' },
  { id: 'summer', label: 'SUMMER', color: '#d9a441' },
  { id: 'autumn', label: 'AUTUMN', color: '#c46a2e' },
  { id: 'winter', label: 'WINTER', color: '#7fa8c9' },
];

export const SEASON_ORDER = ['spring', 'summer', 'autumn', 'winter'];

export const DIAL_SYMBOLS = [
  { id: 'moth', label: 'MOTH' },
  { id: 'fox', label: 'FOX' },
  { id: 'key', label: 'KEY' },
  { id: 'owl', label: 'OWL' },
];

export const KEYPAD_CODE = '0347';
export const DIAL_ANSWER = 'owl';

export const ITEMS = {
  brassKey: { name: 'Brass Key', mark: 'K', blurb: 'Small, warm, and recently oiled.' },
  tornNote: { name: 'Torn Note', mark: 'N', blurb: '“The shelves turn with the seasons.”' },
  brassGear: { name: 'Brass Gear', mark: 'G', blurb: 'A toothed wheel, sized for a dial.' },
  owlCard: { name: 'Owl Card', mark: 'O', blurb: '“The owl watches at midnight.”' },
};

export function hasItem(state, id) {
  return state.pack.includes(id);
}

export function takeItem(state, id) {
  if (!hasItem(state, id)) state.pack.push(id);
}

export function locksOpen(state) {
  return (state.boltReleased ? 1 : 0) + (state.keypadSolved ? 1 : 0) + (state.dialSolved ? 1 : 0);
}

export function doorOpen(state) {
  return locksOpen(state) === LOCK_COUNT;
}

export function markProgress(state, now) {
  state.lastProgressAt = now;
  state.hintReady = false;
}

export function say(state, text, now, holdMs = 6000) {
  state.message = text;
  state.messageUntil = now + holdMs;
}
