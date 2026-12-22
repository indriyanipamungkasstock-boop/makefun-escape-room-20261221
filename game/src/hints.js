// Hints only unlock after the room has stalled: 60 seconds with no solved
// step. Each hint names the next unsolved link in the chain, never the whole
// answer at once.

export const HINT_STALL_MS = 60000;

const HINT_STEPS = [
  {
    when: (s) => !s.coatSearched,
    text: 'Start close to home: something hangs by the door, and its pockets are not empty.',
  },
  {
    when: (s) => s.coatSearched && !s.drawerUnlocked,
    text: 'The brass key is small — try it on the desk drawer.',
  },
  {
    when: (s) => s.drawerUnlocked && !s.noteRead,
    text: 'Read what the drawer was hiding. The torn note names an order.',
  },
  {
    when: (s) => s.noteRead && !s.booksSolved,
    text: 'The seasons turn in order: SPRING, SUMMER, AUTUMN, WINTER. Press the books that way.',
  },
  {
    when: (s) => s.booksSolved && !s.paintingExamined,
    text: 'The painting above the desk is more than a portrait — look at the pocket watch.',
  },
  {
    when: (s) => s.paintingExamined && !s.keypadSolved,
    text: 'The master winds his clock at 3:47. The keypad wants four digits.',
  },
  {
    when: (s) => s.keypadSolved && !s.gearInstalled,
    text: 'The dial will not turn without its gear — the drawer held one.',
  },
  {
    when: (s) => s.gearInstalled && !s.cardRead,
    text: 'The owl card from the hidden compartment names the symbol the dial wants.',
  },
  {
    when: (s) => s.cardRead && !s.dialSolved,
    text: 'Set the brass dial to the OWL, then push the door open.',
  },
];

export function nextHint(state) {
  const step = HINT_STEPS.find((h) => h.when(state));
  return step ? step.text : 'Push the door — it should open now.';
}

export function hintAvailable(state, now) {
  if (state.screen !== 'room') return false;
  if (state.hintReady) return true;
  const since = state.lastProgressAt > 0 ? state.lastProgressAt : state.startedAt;
  return now - since >= HINT_STALL_MS;
}
