import type { Board, Item, ItemType } from './types';

const STORAGE_QUOTA_BYTES = 500 * 1024 * 1024; // 500 MB (D1 single DB limit)

export function countByType(items: Item[]): Record<ItemType | 'all', number> {
  const counts: Record<ItemType | 'all', number> = {
    all: items.length,
    image: 0,
    video: 0,
    file: 0,
    link: 0,
    note: 0,
    task: 0,
  };
  for (const item of items) {
    counts[item.type] += 1;
  }
  return counts;
}

export function boardProgress(items: Item[]): number {
  const tasks = items.filter((i) => i.type === 'task');
  if (tasks.length === 0) return 0;
  const done = tasks.filter((i) => i.done).length;
  return Math.round((done / tasks.length) * 100);
}

export function dashboardStats(
  boards: Board[],
  items: Item[],
): {
  boards: number;
  usedBytes: number;
  completed: number;
  storagePct: number;
} {
  const activeBoards = boards.filter((b) => b.status === 'active');
  const activeBoardIds = new Set(activeBoards.map((b) => b.id));
  const activeItems = items.filter((i) => activeBoardIds.has(i.boardId));

  const usedBytes = activeItems.reduce((sum, i) => sum + (i.sizeBytes ?? 0), 0);
  const completed = activeItems.filter((i) => i.type === 'task' && i.done).length;
  const storagePct = Math.min(100, Math.round((usedBytes / STORAGE_QUOTA_BYTES) * 100));

  return {
    boards: activeBoards.length,
    usedBytes,
    completed,
    storagePct,
  };
}
