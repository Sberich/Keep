export type ItemType = 'link' | 'image' | 'video' | 'file' | 'note' | 'task';

export type BoardStatus = 'active' | 'archived' | 'trashed';

export type BoardIconName =
  | 'gamepad'
  | 'plane'
  | 'graduation-cap'
  | 'briefcase'
  | 'lightbulb'
  | 'film'
  | 'heart'
  | 'bookmark'
  | 'folder'
  | 'code'
  | 'music'
  | 'sparkles';

export interface Board {
  id: string;
  title: string;
  icon: BoardIconName;
  color: string;
  coverUrl?: string;
  status: BoardStatus;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Item {
  id: string;
  boardId: string;
  type: ItemType;
  title: string;
  url?: string;
  content?: string;
  thumbUrl?: string;
  duration?: string;
  sizeBytes?: number;
  done: boolean;
  position: number;
  createdAt: string;
  updatedAt: string;
}
