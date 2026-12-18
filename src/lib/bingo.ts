export type SpotItem = {
  id: string;
  label: string;
  emoji: string;
};

export type Cell = {
  item: SpotItem;
  marked: boolean;
};

/** A card is a flat, row-major list of GRID_SIZE * GRID_SIZE cells. */
export type Card = Cell[];

export const GRID_SIZE = 5;
export const CELL_COUNT = GRID_SIZE * GRID_SIZE;
export const FREE_INDEX = Math.floor(CELL_COUNT / 2);

export const FREE_ITEM: SpotItem = { id: 'free', label: 'Free space', emoji: '⭐' };

export const SPOT_ITEMS: readonly SpotItem[] = [
  { id: 'red-car', label: 'Red car', emoji: '🚗' },
  { id: 'cow', label: 'Cow', emoji: '🐄' },
  { id: 'horse', label: 'Horse', emoji: '🐎' },
  { id: 'bridge', label: 'Bridge', emoji: '🌉' },
  { id: 'gas-station', label: 'Gas station', emoji: '⛽' },
  { id: 'school-bus', label: 'School bus', emoji: '🚌' },
  { id: 'police-car', label: 'Police car', emoji: '🚓' },
  { id: 'fire-truck', label: 'Fire truck', emoji: '🚒' },
  { id: 'motorcycle', label: 'Motorcycle', emoji: '🏍️' },
  { id: 'big-truck', label: 'Big truck', emoji: '🚚' },
  { id: 'tractor', label: 'Tractor', emoji: '🚜' },
  { id: 'train', label: 'Train', emoji: '🚆' },
  { id: 'airplane', label: 'Airplane', emoji: '✈️' },
  { id: 'stop-sign', label: 'Stop sign', emoji: '🛑' },
  { id: 'traffic-light', label: 'Traffic light', emoji: '🚦' },
  { id: 'construction', label: 'Construction cone', emoji: '🚧' },
  { id: 'dog-in-car', label: 'Dog in a car', emoji: '🐕' },
  { id: 'bird', label: 'Bird', emoji: '🐦' },
  { id: 'river', label: 'River or lake', emoji: '🏞️' },
  { id: 'mountain', label: 'Mountain or hill', emoji: '⛰️' },
  { id: 'windmill', label: 'Windmill', emoji: '🌬️' },
  { id: 'water-tower', label: 'Water tower', emoji: '🗼' },
  { id: 'church', label: 'Church', emoji: '⛪' },
  { id: 'flag', label: 'Flag', emoji: '🚩' },
  { id: 'barn', label: 'Barn', emoji: '🛖' },
  { id: 'fast-food', label: 'Fast food sign', emoji: '🍔' },
  { id: 'hotel', label: 'Hotel', emoji: '🏨' },
  { id: 'camper', label: 'RV or camper', emoji: '🚐' },
  { id: 'bike', label: 'Bicycle', emoji: '🚲' },
  { id: 'out-of-state', label: 'Out-of-state plate', emoji: '🔢' },
  { id: 'speed-limit', label: 'Speed limit sign', emoji: '🪧' },
  { id: 'tunnel', label: 'Tunnel', emoji: '🕳️' },
  { id: 'rest-stop', label: 'Rest stop', emoji: '🚻' },
  { id: 'billboard', label: 'Billboard', emoji: '📢' },
  { id: 'yellow-car', label: 'Yellow car', emoji: '🚕' },
  { id: 'boat', label: 'Boat', emoji: '⛵' },
  { id: 'deer-sign', label: 'Deer crossing sign', emoji: '🦌' },
  { id: 'farm-field', label: 'Corn field', emoji: '🌽' },
  { id: 'cell-tower', label: 'Cell tower', emoji: '📡' },
  { id: 'someone-waving', label: 'Someone waving', emoji: '👋' },
];

/** Returns a number in [0, 1). Injectable so tests can be deterministic. */
export type Random = () => number;

function shuffle<T>(items: readonly T[], random: Random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function createCard(
  items: readonly SpotItem[] = SPOT_ITEMS,
  random: Random = Math.random,
): Card {
  const needed = CELL_COUNT - 1;
  if (items.length < needed) {
    throw new Error(`Need at least ${needed} spot items to build a card, got ${items.length}.`);
  }
  const picked = shuffle(items, random).slice(0, needed);
  const cells: Card = picked.map((item) => ({ item, marked: false }));
  cells.splice(FREE_INDEX, 0, { item: FREE_ITEM, marked: true });
  return cells;
}

/** Toggles a cell. The free space always stays marked. Returns a new card. */
export function toggleCell(card: Card, index: number): Card {
  if (index === FREE_INDEX || index < 0 || index >= card.length) return card;
  return card.map((cell, i) => (i === index ? { ...cell, marked: !cell.marked } : cell));
}

/** Every winning line (rows, columns, both diagonals) as lists of cell indexes. */
export const WINNING_LINES: readonly (readonly number[])[] = (() => {
  const lines: number[][] = [];
  const range = [...Array(GRID_SIZE).keys()];
  for (const r of range) lines.push(range.map((c) => r * GRID_SIZE + c));
  for (const c of range) lines.push(range.map((r) => r * GRID_SIZE + c));
  lines.push(range.map((i) => i * GRID_SIZE + i));
  lines.push(range.map((i) => i * GRID_SIZE + (GRID_SIZE - 1 - i)));
  return lines;
})();

/** Returns the completed lines on a card. Empty when there is no bingo yet. */
export function findBingoLines(card: Card): number[][] {
  return WINNING_LINES.filter((line) => line.every((i) => card[i]?.marked)).map((l) => [...l]);
}

/** Set of cell indexes that are part of any completed line, for highlighting. */
export function winningCells(card: Card): Set<number> {
  return new Set(findBingoLines(card).flat());
}

export function markedCount(card: Card): number {
  return card.filter((cell, i) => cell.marked && i !== FREE_INDEX).length;
}

/** Type guard used when loading a saved card from storage. */
export function isCard(value: unknown): value is Card {
  return (
    Array.isArray(value) &&
    value.length === CELL_COUNT &&
    value.every(
      (cell) =>
        typeof cell === 'object' &&
        cell !== null &&
        typeof cell.marked === 'boolean' &&
        typeof cell.item?.id === 'string' &&
        typeof cell.item?.label === 'string' &&
        typeof cell.item?.emoji === 'string',
    )
  );
}
