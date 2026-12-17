import { useCallback, useEffect, useRef, useState } from 'react';
import {
  UnauthorizedError,
  type BootstrapPayload,
  type CreateBoardInput,
  type CreateItemInput,
  type Repository,
  type UpdateBoardInput,
  type UpdateItemInput,
} from '../data/repository';
import { detectInput } from '../lib/detect';
import type { Board, Item } from '../lib/types';

const CACHE_KEY = 'keep:v1';

export interface ToastMessage {
  id: number;
  tone: 'info' | 'success' | 'error';
  text: string;
}

export type StoreStatus = 'loading' | 'ready' | 'unauth';

function readCache(): BootstrapPayload | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BootstrapPayload;
    if (Array.isArray(parsed.boards) && Array.isArray(parsed.items)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeCache(boards: Board[], items: Item[]): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ boards, items }));
  } catch {
    // ignore storage quota errors
  }
}

export function useKeepStore(repo: Repository) {
  const cached = readCache();
  const [boards, setBoards] = useState<Board[]>(cached?.boards ?? []);
  const [items, setItems] = useState<Item[]>(cached?.items ?? []);
  const [status, setStatus] = useState<StoreStatus>(cached ? 'ready' : 'loading');
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const boardsRef = useRef(boards);
  const itemsRef = useRef(items);
  boardsRef.current = boards;
  itemsRef.current = items;

  const notify = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), tone, text });
    toastTimer.current = window.setTimeout(() => setToast(null), 3500);
  }, []);

  const sync = useCallback(async () => {
    try {
      const data = await repo.bootstrap();
      setBoards(data.boards);
      setItems(data.items);
      writeCache(data.boards, data.items);
      setStatus('ready');
    } catch (err) {
      if (err instanceof UnauthorizedError) {
        setStatus('unauth');
      } else {
        setStatus('ready');
        notify('ไม่สามารถซิงก์ข้อมูลได้ แสดงข้อมูลล่าสุดในเครื่อง', 'error');
      }
    }
  }, [repo, notify]);

  useEffect(() => {
    void sync();
  }, [sync]);

  const handleError = useCallback(
    (err: unknown, fallbackMsg: string) => {
      if (err instanceof UnauthorizedError) {
        setStatus('unauth');
        return;
      }
      const message = err instanceof Error ? err.message : fallbackMsg;
      notify(message || fallbackMsg, 'error');
    },
    [notify],
  );

  const login = useCallback(
    async (password: string) => {
      await repo.login(password);
      await sync();
    },
    [repo, sync],
  );

  const logout = useCallback(async () => {
    await repo.logout();
    localStorage.removeItem(CACHE_KEY);
    setBoards([]);
    setItems([]);
    setStatus('unauth');
  }, [repo]);

  const createBoard = useCallback(
    async (input: CreateBoardInput) => {
      const prev = boardsRef.current;
      const tempId = `temp-${Date.now()}`;
      const now = new Date().toISOString();
      const optimistic: Board = {
        id: tempId,
        title: input.title.trim(),
        icon: input.icon,
        color: input.color,
        coverUrl: input.coverUrl,
        status: 'active',
        pinned: false,
        createdAt: now,
        updatedAt: now,
      };
      setBoards([optimistic, ...prev]);

      try {
        const created = await repo.createBoard(input);
        setBoards((curr) => {
          const next = curr.map((b) => (b.id === tempId ? created : b));
          writeCache(next, itemsRef.current);
          return next;
        });
        notify(`สร้างบอร์ด "${created.title}" แล้ว`, 'success');
        return created;
      } catch (err) {
        setBoards(prev);
        handleError(err, 'สร้างบอร์ดไม่สำเร็จ');
        return null;
      }
    },
    [repo, notify, handleError],
  );

  const updateBoard = useCallback(
    async (id: string, patch: UpdateBoardInput) => {
      const prev = boardsRef.current;
      const now = new Date().toISOString();
      setBoards((curr) =>
        curr.map((b) =>
          b.id === id
            ? {
                ...b,
                ...patch,
                coverUrl: patch.coverUrl === null ? undefined : (patch.coverUrl ?? b.coverUrl),
                updatedAt: now,
              }
            : b,
        ),
      );

      try {
        const updated = await repo.updateBoard(id, patch);
        setBoards((curr) => {
          const next = curr.map((b) => (b.id === id ? updated : b));
          writeCache(next, itemsRef.current);
          return next;
        });
      } catch (err) {
        setBoards(prev);
        handleError(err, 'อัปเดตบอร์ดไม่สำเร็จ');
      }
    },
    [repo, handleError],
  );

  const deleteBoard = useCallback(
    async (id: string) => {
      const prevBoards = boardsRef.current;
      const prevItems = itemsRef.current;
      setBoards((curr) => curr.filter((b) => b.id !== id));
      setItems((curr) => curr.filter((i) => i.boardId !== id));

      try {
        await repo.deleteBoard(id);
        writeCache(
          prevBoards.filter((b) => b.id !== id),
          prevItems.filter((i) => i.boardId !== id),
        );
        notify('ลบบอร์ดถาวรแล้ว', 'info');
      } catch (err) {
        setBoards(prevBoards);
        setItems(prevItems);
        handleError(err, 'ลบบอร์ดไม่สำเร็จ');
      }
    },
    [repo, notify, handleError],
  );

  const createItem = useCallback(
    async (input: CreateItemInput) => {
      const prevItems = itemsRef.current;
      const tempId = `temp-${Date.now()}`;
      const now = new Date().toISOString();
      const optimistic: Item = {
        id: tempId,
        boardId: input.boardId,
        type: input.type,
        title: input.title,
        url: input.url,
        content: input.content,
        thumbUrl: input.thumbUrl,
        duration: input.duration,
        sizeBytes: input.sizeBytes ?? 0,
        done: Boolean(input.done),
        position: prevItems.filter((i) => i.boardId === input.boardId).length,
        createdAt: now,
        updatedAt: now,
      };
      setItems([...prevItems, optimistic]);

      try {
        const created = await repo.createItem(input);
        setItems((curr) => {
          const next = curr.map((i) => (i.id === tempId ? created : i));
          writeCache(boardsRef.current, next);
          return next;
        });
        notify('บันทึกแล้ว', 'success');
        return created;
      } catch (err) {
        setItems(prevItems);
        handleError(err, 'บันทึกไม่สำเร็จ');
        return null;
      }
    },
    [repo, notify, handleError],
  );

  const saveQuick = useCallback(
    async (raw: string, boardId: string) => {
      const prevItems = itemsRef.current;
      const detected = detectInput(raw);
      const tempId = `temp-${Date.now()}`;
      const now = new Date().toISOString();
      const optimistic: Item = {
        id: tempId,
        boardId,
        type: detected.type,
        title: detected.title,
        url: detected.url,
        content: detected.content,
        thumbUrl: detected.type === 'image' ? detected.url : undefined,
        sizeBytes: new TextEncoder().encode(raw).length,
        done: false,
        position: prevItems.filter((i) => i.boardId === boardId).length,
        createdAt: now,
        updatedAt: now,
      };
      setItems([...prevItems, optimistic]);

      try {
        const created = await repo.save(raw, boardId);
        setItems((curr) => {
          const next = curr.map((i) => (i.id === tempId ? created : i));
          writeCache(boardsRef.current, next);
          return next;
        });
        notify('เก็บเข้าบอร์ดแล้ว', 'success');
        return created;
      } catch (err) {
        setItems(prevItems);
        handleError(err, 'บันทึกไม่สำเร็จ');
        return null;
      }
    },
    [repo, notify, handleError],
  );

  const updateItem = useCallback(
    async (id: string, patch: UpdateItemInput) => {
      const prevItems = itemsRef.current;
      const now = new Date().toISOString();
      setItems((curr) =>
        curr.map((i) => (i.id === id ? { ...i, ...patch, updatedAt: now } : i)),
      );

      try {
        const updated = await repo.updateItem(id, patch);
        setItems((curr) => {
          const next = curr.map((i) => (i.id === id ? updated : i));
          writeCache(boardsRef.current, next);
          return next;
        });
      } catch (err) {
        setItems(prevItems);
        handleError(err, 'อัปเดตรายการไม่สำเร็จ');
      }
    },
    [repo, handleError],
  );

  const toggleTask = useCallback(
    async (id: string) => {
      const target = itemsRef.current.find((i) => i.id === id);
      if (!target) return;
      await updateItem(id, { done: !target.done });
    },
    [updateItem],
  );

  const deleteItem = useCallback(
    async (id: string) => {
      const prevItems = itemsRef.current;
      setItems((curr) => curr.filter((i) => i.id !== id));

      try {
        await repo.deleteItem(id);
        writeCache(
          boardsRef.current,
          prevItems.filter((i) => i.id !== id),
        );
      } catch (err) {
        setItems(prevItems);
        handleError(err, 'ลบรายการไม่สำเร็จ');
      }
    },
    [repo, handleError],
  );

  const dismissToast = useCallback(() => setToast(null), []);

  return {
    boards,
    items,
    status,
    toast,
    actions: {
      sync,
      login,
      logout,
      createBoard,
      updateBoard,
      deleteBoard,
      createItem,
      saveQuick,
      updateItem,
      toggleTask,
      deleteItem,
      notify,
      dismissToast,
    },
  };
}
