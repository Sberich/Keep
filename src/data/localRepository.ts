import { detectInput, safeUrl } from '../lib/detect';
import type { Board, Item } from '../lib/types';

const SAFE_DATA_IMAGE_RE = /^data:image\/(webp|png|jpe?g|gif|avif);base64,[A-Za-z0-9+/=]+$/i;

function safeImg(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (trimmed.startsWith('data:')) {
    return trimmed.length <= 550_000 && SAFE_DATA_IMAGE_RE.test(trimmed) ? trimmed : undefined;
  }
  return safeUrl(trimmed);
}
import { MOCK_DATA } from './mock';
import type {
  BootstrapPayload,
  CreateBoardInput,
  CreateItemInput,
  Repository,
  UpdateBoardInput,
  UpdateItemInput,
} from './repository';

const STORAGE_KEY = 'keep:local:v1';

function load(): BootstrapPayload {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BootstrapPayload;
      if (Array.isArray(parsed.boards) && Array.isArray(parsed.items)) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupt storage
  }
  const cloned: BootstrapPayload = structuredClone(MOCK_DATA);
  save(cloned);
  return cloned;
}

function save(data: BootstrapPayload): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore quota error
  }
}

export class LocalRepository implements Repository {
  async bootstrap(): Promise<BootstrapPayload> {
    return load();
  }

  async login(_password: string): Promise<void> {
    // Local mode does not require auth
  }

  async logout(): Promise<void> {
    // Local mode does not require auth
  }

  async createBoard(input: CreateBoardInput): Promise<Board> {
    const data = load();
    const now = new Date().toISOString();
    const board: Board = {
      id: `b-${crypto.randomUUID().slice(0, 8)}`,
      title: input.title.trim(),
      icon: input.icon,
      color: input.color,
      coverUrl: safeImg(input.coverUrl),
      status: 'active',
      pinned: false,
      createdAt: now,
      updatedAt: now,
    };
    data.boards.unshift(board);
    save(data);
    return board;
  }

  async updateBoard(id: string, patch: UpdateBoardInput): Promise<Board> {
    const data = load();
    const idx = data.boards.findIndex((b) => b.id === id);
    if (idx < 0) throw new Error('Board not found');
    const current = data.boards[idx];
    const updated: Board = {
      ...current,
      ...patch,
      coverUrl: patch.coverUrl === null ? undefined : (safeImg(patch.coverUrl) ?? current.coverUrl),
      updatedAt: new Date().toISOString(),
    };
    data.boards[idx] = updated;
    save(data);
    return updated;
  }

  async deleteBoard(id: string): Promise<void> {
    const data = load();
    data.boards = data.boards.filter((b) => b.id !== id);
    data.items = data.items.filter((i) => i.boardId !== id);
    save(data);
  }

  async createItem(input: CreateItemInput): Promise<Item> {
    const data = load();
    const now = new Date().toISOString();
    const boardItems = data.items.filter((i) => i.boardId === input.boardId);
    const item: Item = {
      id: `i-${crypto.randomUUID().slice(0, 8)}`,
      boardId: input.boardId,
      type: input.type,
      title: input.title.trim(),
      url: input.url ? safeUrl(input.url) : undefined,
      content: input.content,
      thumbUrl: safeImg(input.thumbUrl),
      duration: input.duration,
      sizeBytes: input.sizeBytes ?? 0,
      done: Boolean(input.done),
      position: boardItems.length,
      createdAt: now,
      updatedAt: now,
    };
    data.items.push(item);
    const board = data.boards.find((b) => b.id === input.boardId);
    if (board) board.updatedAt = now;
    save(data);
    return item;
  }

  async updateItem(id: string, patch: UpdateItemInput): Promise<Item> {
    const data = load();
    const idx = data.items.findIndex((i) => i.id === id);
    if (idx < 0) throw new Error('Item not found');
    const now = new Date().toISOString();
    const updated: Item = { ...data.items[idx], ...patch, updatedAt: now };
    data.items[idx] = updated;
    const board = data.boards.find((b) => b.id === updated.boardId);
    if (board) board.updatedAt = now;
    save(data);
    return updated;
  }

  async deleteItem(id: string): Promise<void> {
    const data = load();
    data.items = data.items.filter((i) => i.id !== id);
    save(data);
  }

  async save(raw: string, boardId: string): Promise<Item> {
    const detected = detectInput(raw);
    return this.createItem({
      boardId,
      type: detected.type,
      title: detected.title,
      url: detected.url,
      content: detected.content,
      thumbUrl: detected.type === 'image' ? detected.url : undefined,
      sizeBytes: new TextEncoder().encode(raw).length,
    });
  }
}
