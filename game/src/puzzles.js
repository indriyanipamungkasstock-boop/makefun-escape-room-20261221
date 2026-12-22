// Every puzzle in the room: what happens when the player clicks it, and
// what it needs before it answers. The chain is:
//   coat -> brass key -> desk drawer -> torn note + brass gear
//   note -> bookshelf in season order -> hidden compartment -> owl card
//   painting -> keypad code 0347 (the hour the master winds the clock)
//   gear + owl card -> brass dial -> OWL -> the door's third lock
// Books solved releases the bolt; keypad and dial are the other two locks.

import {
  DIAL_ANSWER,
  DIAL_SYMBOLS,
  KEYPAD_CODE,
  SEASON_ORDER,
  doorOpen,
  hasItem,
  markProgress,
  say,
  takeItem,
} from './state.js';
import {
  dialSound,
  doorSound,
  errorSound,
  pickupSound,
  tickSound,
  unlockSound,
} from './audio.js';

export function searchCoat(state, now) {
  if (state.coatSearched) {
    say(state, 'The coat is empty now. It smells of oil and old paper.', now);
    return;
  }
  state.coatSearched = true;
  takeItem(state, 'brassKey');
  pickupSound();
  markProgress(state, now);
  say(state, 'In the coat pocket: a small brass key. It must fit something here.', now, 8000);
}

export function tryDrawer(state, now) {
  if (state.drawerOpen) {
    state.panel = 'drawer';
    return;
  }
  if (!state.drawerUnlocked) {
    if (!hasItem(state, 'brassKey')) {
      errorSound();
      say(state, 'The desk drawer is locked. The key is somewhere in this room.', now);
      return;
    }
    state.drawerUnlocked = true;
    unlockSound();
    markProgress(state, now);
    say(state, 'The brass key turns. The drawer slides open.', now);
  }
  state.drawerOpen = true;
  state.panel = 'drawer';
}

export function takeFromDrawer(state, itemId, now) {
  if (itemId === 'tornNote' && !hasItem(state, 'tornNote')) {
    takeItem(state, 'tornNote');
    pickupSound();
    markProgress(state, now);
    say(state, 'A torn note: “The shelves turn with the seasons.”', now, 8000);
    return;
  }
  if (itemId === 'brassGear' && !hasItem(state, 'brassGear')) {
    takeItem(state, 'brassGear');
    state.gearTaken = true;
    pickupSound();
    markProgress(state, now);
    say(state, 'A brass gear — it looks made for the dial on the door.', now, 8000);
  }
}

export function readNote(state, now) {
  state.noteRead = true;
  state.panel = 'note';
  say(state, '“The shelves turn with the seasons: SPRING, SUMMER, AUTUMN, WINTER.”', now, 9000);
}

export function readCard(state, now) {
  state.cardRead = true;
  state.panel = 'card';
  say(state, 'The card shows an owl: “The owl watches at midnight.”', now, 9000);
  // The dial may already point at the OWL — reading the card completes it.
  if (state.gearInstalled && DIAL_SYMBOLS[state.dialSymbol].id === DIAL_ANSWER && !state.dialSolved) {
    state.dialSolved = true;
    unlockSound();
    markProgress(state, now);
    say(state, 'The OWL — and the dial is already there. The third lock falls open!', now, 9000);
  }
}

export function examinePainting(state, now) {
  state.paintingExamined = true;
  state.panel = 'painting';
  say(
    state,
    'Master Anselm holds his pocket watch: 3:47. The plaque reads “wound daily at 3:47”.',
    now,
    9000,
  );
}

export function pressBook(state, seasonId, now) {
  if (state.booksSolved) return;
  if (!hasItem(state, 'tornNote')) {
    say(state, 'Four books, one for each season. Something tells you there is an order — find the clue first.', now);
    return;
  }
  const expected = SEASON_ORDER[state.booksProgress.length];
  if (seasonId === expected) {
    state.booksProgress.push(seasonId);
    tickSound();
    if (state.booksProgress.length === SEASON_ORDER.length) {
      state.booksSolved = true;
      state.boltReleased = true;
      unlockSound();
      markProgress(state, now);
      say(state, 'Click — the last book settles. A hidden compartment opens, and the door’s bolt draws back. One lock down.', now, 9000);
    } else {
      say(state, `The ${seasonId} book sinks in with a soft click.`, now, 4000);
    }
  } else {
    state.booksProgress = [];
    state.booksWrong += 1;
    state.shakeUntil = now + 450;
    errorSound();
    say(state, 'A dull thunk — the books reset. The note said the seasons turn in order.', now, 6000);
  }
}

export function takeOwlCard(state, now) {
  if (state.cardTaken) return;
  state.cardTaken = true;
  takeItem(state, 'owlCard');
  pickupSound();
  markProgress(state, now);
  say(state, 'Inside the compartment: a card painted with an owl.', now, 8000);
}

export function pressKeypad(state, digit, now) {
  if (state.keypadSolved) return;
  if (state.keypadEntry.length >= 4) state.keypadEntry = '';
  state.keypadEntry += digit;
  tickSound();
  if (state.keypadEntry.length === 4) {
    if (state.keypadEntry === KEYPAD_CODE) {
      state.keypadSolved = true;
      unlockSound();
      markProgress(state, now);
      say(state, 'The keypad chirps and the second lock springs open. Two down, one to go.', now, 8000);
      state.keypadEntry = '';
    } else {
      state.keypadEntry = '';
      state.shakeUntil = now + 450;
      errorSound();
      say(state, 'A harsh buzz. Wrong code — the painting knows the hour.', now, 6000);
    }
  }
}

export function installGear(state, now) {
  if (state.gearInstalled) return false;
  if (!hasItem(state, 'brassGear')) {
    say(state, 'The dial is missing a gear — it will not turn until one is fitted.', now);
    return false;
  }
  state.gearInstalled = true;
  unlockSound();
  markProgress(state, now);
  say(state, 'The brass gear slots home. The dial turns freely now.', now, 7000);
  return true;
}

export function turnDial(state, now) {
  if (state.dialSolved) return;
  if (!state.gearInstalled) {
    errorSound();
    say(state, 'The dial sticks — a gear is missing from its heart.', now);
    return;
  }
  state.dialSymbol = (state.dialSymbol + 1) % DIAL_SYMBOLS.length;
  dialSound();
  const symbol = DIAL_SYMBOLS[state.dialSymbol];
  if (symbol.id === DIAL_ANSWER && hasItem(state, 'owlCard')) {
    state.dialSolved = true;
    unlockSound();
    markProgress(state, now);
    say(state, 'The dial settles on the OWL. The third lock falls open — the door is free!', now, 9000);
  } else if (symbol.id === DIAL_ANSWER) {
    say(state, 'The dial points at the OWL… but nothing catches. Something must name the right symbol first.', now, 7000);
  } else {
    say(state, `The dial turns to the ${symbol.label}.`, now, 3000);
  }
}

export function tryDoor(state, now) {
  if (doorOpen(state)) {
    state.screen = 'won';
    state.wonAtMs = state.elapsedMs;
    doorSound();
    return true;
  }
  const missing = [];
  if (!state.boltReleased) missing.push('the bolt (the bookshelf mechanism)');
  if (!state.keypadSolved) missing.push('the keypad');
  if (!state.dialSolved) missing.push('the brass dial');
  errorSound();
  say(state, `The door holds fast. Still locked: ${missing.join(', ')}.`, now, 7000);
  return false;
}
