import type { Board, Item } from '../lib/types';
import {
  UnauthorizedError,
  type BootstrapPayload,
  type CreateBoardInput,
  type CreateItemInput,
  type Repository,
  type UpdateBoardInput,
  type UpdateItemInput,
} from './repository';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const { headers, ...rest } = init ?? {};
  const res = await fetch(path, {
    credentials: 'include',
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(headers ?? {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  const msg = (data as { error?: string }).error;

  if (res.status === 401) {
    throw new UnauthorizedError(msg || 'Unauthorized');
  }

  if (!res.ok) {
    throw new Error(msg || `Request failed (${res.status})`);
  }
  return data as T;
}

export class ApiRepository implements Repository {
  bootstrap(): Promise<BootstrapPayload> {
    return request<BootstrapPayload>('/api/bootstrap');
  }

  async login(password: string): Promise<void> {
    await request('/api/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
  }

  async logout(): Promise<void> {
    await request('/api/logout', { method: 'POST' });
  }

  async createBoard(input: CreateBoardInput): Promise<Board> {
    const res = await request<{ board: Board }>('/api/boards', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return res.board;
  }

  async updateBoard(id: string, patch: UpdateBoardInput): Promise<Board> {
    const res = await request<{ board: Board }>(`/api/boards/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    return res.board;
  }

  async deleteBoard(id: string): Promise<void> {
    await request(`/api/boards/${encodeURIComponent(id)}`, { method: 'DELETE' });
  }

  async createItem(input: CreateItemInput): Promise<Item> {
    const res = await request<{ item: Item }>('/api/items', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return res.item;
  }

  async updateItem(id: string, patch: UpdateItemInput): Promise<Item> {
    const res = await request<{ item: Item }>(`/api/items/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    return res.item;
  }

  async deleteItem(id: string): Promise<void> {
    await request(`/api/items/${encodeURIComponent(id)}`, { method: 'DELETE' });
  }

  async save(raw: string, boardId: string): Promise<Item> {
    const res = await request<{ item: Item }>('/api/save', {
      method: 'POST',
      body: JSON.stringify({ raw, boardId }),
    });
    return res.item;
  }
}
