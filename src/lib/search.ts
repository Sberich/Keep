import type { Board, Item } from './types';

function normalize(text: string): string {
  return text.normalize('NFC').toLowerCase();
}

export function searchAll(
  query: string,
  boards: Board[],
  items: Item[],
): { boards: Board[]; items: Item[] } {
  const trimmed = normalize(query).trim();
  if (!trimmed) {
    return { boards, items };
  }

  const tokens = trimmed.split(/\s+/).filter(Boolean);

  const matchedBoards = boards.filter((b) => {
    const hay = normalize(b.title);
    return tokens.every((t) => hay.includes(t));
  });

  const matchedItems = items.filter((i) => {
    const hay = normalize([i.title, i.content ?? '', i.url ?? ''].join(' '));
    return tokens.every((t) => hay.includes(t));
  });

  return { boards: matchedBoards, items: matchedItems };
}
