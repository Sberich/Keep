import type { Board, BoardIconName, BoardStatus, Item, ItemType } from '../lib/types';

export class UnauthorizedError extends Error {
  constructor(message = 'Unauthorized') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

export interface CreateBoardInput {
  title: string;
  icon: BoardIconName;
  color: string;
  coverUrl?: string;
}

export interface UpdateBoardInput {
  title?: string;
  icon?: BoardIconName;
  color?: string;
  coverUrl?: string | null;
  status?: BoardStatus;
  pinned?: boolean;
}

export interface CreateItemInput {
  boardId: string;
  type: ItemType;
  title: string;
  url?: string;
  content?: string;
  thumbUrl?: string;
  duration?: string;
  sizeBytes?: number;
  done?: boolean;
}

export interface UpdateItemInput {
  boardId?: string;
  title?: string;
  url?: string;
  content?: string;
  done?: boolean;
  position?: number;
}

export interface BootstrapPayload {
  boards: Board[];
  items: Item[];
}

export interface Repository {
  bootstrap(): Promise<BootstrapPayload>;
  login(password: string): Promise<void>;
  logout(): Promise<void>;
  createBoard(input: CreateBoardInput): Promise<Board>;
  updateBoard(id: string, patch: UpdateBoardInput): Promise<Board>;
  deleteBoard(id: string): Promise<void>;
  createItem(input: CreateItemInput): Promise<Item>;
  updateItem(id: string, patch: UpdateItemInput): Promise<Item>;
  deleteItem(id: string): Promise<void>;
  save(raw: string, boardId: string): Promise<Item>;
}
