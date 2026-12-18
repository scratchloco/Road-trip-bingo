import { describe, expect, it } from '@jest/globals';

import {
  CELL_COUNT,
  FREE_INDEX,
  GRID_SIZE,
  SPOT_ITEMS,
  WINNING_LINES,
  createCard,
  findBingoLines,
  isCard,
  markedCount,
  toggleCell,
  winningCells,
  type Card,
} from './bingo';

/** Small deterministic PRNG so shuffles are repeatable in tests. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 2 ** 32;
    return s / 2 ** 32;
  };
}

function markAll(card: Card, indexes: number[]): Card {
  return indexes.reduce((c, i) => toggleCell(c, i), card);
}

describe('createCard', () => {
  it('builds a 5x5 card with a marked free space in the center', () => {
    const card = createCard(SPOT_ITEMS, seeded(1));
    expect(card).toHaveLength(CELL_COUNT);
    expect(card[FREE_INDEX].item.id).toBe('free');
    expect(card[FREE_INDEX].marked).toBe(true);
    expect(markedCount(card)).toBe(0);
  });

  it('never repeats an item on one card', () => {
    const card = createCard(SPOT_ITEMS, seeded(42));
    const ids = card.map((c) => c.item.id);
    expect(new Set(ids).size).toBe(CELL_COUNT);
  });

  it('gives different cards for different random seeds', () => {
    const a = createCard(SPOT_ITEMS, seeded(1)).map((c) => c.item.id);
    const b = createCard(SPOT_ITEMS, seeded(2)).map((c) => c.item.id);
    expect(a).not.toEqual(b);
  });

  it('throws when there are not enough items', () => {
    expect(() => createCard(SPOT_ITEMS.slice(0, 10))).toThrow(/at least 24/);
  });
});

describe('toggleCell', () => {
  it('marks and unmarks a cell without mutating the original', () => {
    const card = createCard(SPOT_ITEMS, seeded(3));
    const marked = toggleCell(card, 0);
    expect(marked[0].marked).toBe(true);
    expect(card[0].marked).toBe(false);
    expect(toggleCell(marked, 0)[0].marked).toBe(false);
  });

  it('keeps the free space marked', () => {
    const card = createCard(SPOT_ITEMS, seeded(3));
    expect(toggleCell(card, FREE_INDEX)[FREE_INDEX].marked).toBe(true);
  });

  it('ignores out-of-range indexes', () => {
    const card = createCard(SPOT_ITEMS, seeded(3));
    expect(toggleCell(card, -1)).toBe(card);
    expect(toggleCell(card, CELL_COUNT)).toBe(card);
  });
});

describe('findBingoLines', () => {
  it('has 12 possible lines on a 5x5 card', () => {
    expect(WINNING_LINES).toHaveLength(GRID_SIZE * 2 + 2);
  });

  it('finds no bingo on a fresh card', () => {
    expect(findBingoLines(createCard(SPOT_ITEMS, seeded(4)))).toEqual([]);
  });

  it('detects a completed row', () => {
    const card = markAll(createCard(SPOT_ITEMS, seeded(5)), [0, 1, 2, 3, 4]);
    expect(findBingoLines(card)).toEqual([[0, 1, 2, 3, 4]]);
  });

  it('detects a column', () => {
    const card = markAll(createCard(SPOT_ITEMS, seeded(5)), [1, 6, 11, 16, 21]);
    expect(findBingoLines(card)).toEqual([[1, 6, 11, 16, 21]]);
  });

  it('counts the free space toward the middle row and diagonals', () => {
    const card = markAll(createCard(SPOT_ITEMS, seeded(6)), [0, 6, 18, 24]);
    expect(findBingoLines(card)).toEqual([[0, 6, 12, 18, 24]]);
  });

  it('detects the anti-diagonal', () => {
    const card = markAll(createCard(SPOT_ITEMS, seeded(6)), [4, 8, 16, 20]);
    expect(findBingoLines(card)).toEqual([[4, 8, 12, 16, 20]]);
  });

  it('does not count four in a row', () => {
    const card = markAll(createCard(SPOT_ITEMS, seeded(7)), [0, 1, 2, 3]);
    expect(findBingoLines(card)).toEqual([]);
  });

  it('reports every winning cell for highlighting', () => {
    const card = markAll(createCard(SPOT_ITEMS, seeded(8)), [0, 1, 2, 3, 4, 5, 10, 15, 20]);
    expect([...winningCells(card)].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 10, 15, 20]);
  });
});

describe('isCard', () => {
  it('accepts a real card and rejects bad data', () => {
    expect(isCard(createCard(SPOT_ITEMS, seeded(9)))).toBe(true);
    expect(isCard(null)).toBe(false);
    expect(isCard([])).toBe(false);
    expect(isCard(Array(CELL_COUNT).fill({ marked: 'yes' }))).toBe(false);
  });
});
