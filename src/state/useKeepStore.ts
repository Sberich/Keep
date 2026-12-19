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
import { parseBackup, serializeBackup } from '../lib/backup';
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

function tempId(): string {
  return `temp-${crypto.randomUUID()}`;
}

export function useKeepStore(repo: Repository) {
  const [initialCache] = useState<BootstrapPayload | null>(() => readCache());
  const [boards, setBoards] = useState<Board[]>(() => initialCache?.boards ?? []);
  const [items, setItems] = useState<Item[]>(() => initialCache?.items ?? []);
  const [status, setStatus] = useState<StoreStatus>(() => (initialCache ? 'ready' : 'loading'));
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const boardsRef = useRef(boards);
  const itemsRef = useRef(items);
  boardsRef.current = boards;
  itemsRef.current = items;

  useEffect(() => {
    return () => window.clearTimeout(toastTimer.current);
  }, []);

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
        const detail = err instanceof Error && err.message ? err.message : 'ไม่สามารถซิงก์ข้อมูลได้';
        notify(detail, 'error');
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
    try {
      await repo.logout();
    } catch {
      // Clear local session state even if network request fails
    } finally {
      localStorage.removeItem(CACHE_KEY);
      setBoards([]);
      setItems([]);
      setStatus('unauth');
    }
  }, [repo]);

  const createBoard = useCallback(
    async (input: CreateBoardInput) => {
      const id = tempId();
      const now = new Date().toISOString();
      const optimistic: Board = {
        id,
        title: input.title.trim(),
        icon: input.icon,
        color: input.color,
        coverUrl: input.coverUrl,
        status: 'active',
        pinned: false,
        createdAt: now,
        updatedAt: now,
      };
      setBoards((curr) => [optimistic, ...curr]);

      try {
        const created = await repo.createBoard(input);
        setBoards((curr) => {
          const next = curr.map((b) => (b.id === id ? created : b));
          writeCache(next, itemsRef.current);
          return next;
        });
        notify(`สร้างบอร์ด "${created.title}" แล้ว`, 'success');
        return created;
      } catch (err) {
        setBoards((curr) => curr.filter((b) => b.id !== id));
        handleError(err, 'สร้างบอร์ดไม่สำเร็จ');
        return null;
      }
    },
    [repo, notify, handleError],
  );

  const updateBoard = useCallback(
    async (id: string, patch: UpdateBoardInput) => {
      const prevBoard = boardsRef.current.find((b) => b.id === id);
      if (!prevBoard) return;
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
        setBoards((curr) => curr.map((b) => (b.id === id ? prevBoard : b)));
        handleError(err, 'อัปเดตบอร์ดไม่สำเร็จ');
      }
    },
    [repo, handleError],
  );

  const deleteBoard = useCallback(
    async (id: string) => {
      const removedBoard = boardsRef.current.find((b) => b.id === id);
      const removedItems = itemsRef.current.filter((i) => i.boardId === id);
      setBoards((curr) => curr.filter((b) => b.id !== id));
      setItems((curr) => curr.filter((i) => i.boardId !== id));

      try {
        await repo.deleteBoard(id);
        writeCache(
          boardsRef.current.filter((b) => b.id !== id),
          itemsRef.current.filter((i) => i.boardId !== id),
        );
        notify('ลบบอร์ดถาวรแล้ว', 'info');
      } catch (err) {
        if (removedBoard) {
          setBoards((curr) => [removedBoard, ...curr]);
        }
        if (removedItems.length > 0) {
          setItems((curr) => [...curr, ...removedItems]);
        }
        handleError(err, 'ลบบอร์ดไม่สำเร็จ');
      }
    },
    [repo, notify, handleError],
  );

  const touchBoard = useCallback((boardId: string, iso: string) => {
    setBoards((curr) => curr.map((b) => (b.id === boardId ? { ...b, updatedAt: iso } : b)));
  }, []);

  const createItem = useCallback(
    async (input: CreateItemInput) => {
      const id = tempId();
      const now = new Date().toISOString();
      const optimistic: Item = {
        id,
        boardId: input.boardId,
        type: input.type,
        title: input.title,
        url: input.url,
        content: input.content,
        thumbUrl: input.thumbUrl,
        duration: input.duration,
        sizeBytes: input.sizeBytes ?? 0,
        done: Boolean(input.done),
        position: itemsRef.current.filter((i) => i.boardId === input.boardId).length,
        createdAt: now,
        updatedAt: now,
      };
      setItems((curr) => [...curr, optimistic]);

      try {
        const created = await repo.createItem(input);
        touchBoard(input.boardId, created.updatedAt);
        setItems((curr) => {
          const next = curr.map((i) => (i.id === id ? created : i));
          writeCache(boardsRef.current, next);
          return next;
        });
        notify('บันทึกแล้ว', 'success');
        return created;
      } catch (err) {
        setItems((curr) => curr.filter((i) => i.id !== id));
        handleError(err, 'บันทึกไม่สำเร็จ');
        return null;
      }
    },
    [repo, notify, handleError],
  );

  const saveQuick = useCallback(
    async (raw: string, boardId: string) => {
      const detected = detectInput(raw);
      const id = tempId();
      const now = new Date().toISOString();
      const optimistic: Item = {
        id,
        boardId,
        type: detected.type,
        title: detected.title,
        url: detected.url,
        content: detected.content,
        thumbUrl: detected.type === 'image' ? detected.url : undefined,
        sizeBytes: new TextEncoder().encode(raw).length,
        done: false,
        position: itemsRef.current.filter((i) => i.boardId === boardId).length,
        createdAt: now,
        updatedAt: now,
      };
      setItems((curr) => [...curr, optimistic]);

      try {
        const created = await repo.save(raw, boardId);
        touchBoard(boardId, created.updatedAt);
        setItems((curr) => {
          const next = curr.map((i) => (i.id === id ? created : i));
          writeCache(boardsRef.current, next);
          return next;
        });
        notify('เก็บเข้าบอร์ดแล้ว', 'success');
        return created;
      } catch (err) {
        setItems((curr) => curr.filter((i) => i.id !== id));
        handleError(err, 'บันทึกไม่สำเร็จ');
        return null;
      }
    },
    [repo, notify, handleError],
  );

  const updateItem = useCallback(
    async (id: string, patch: UpdateItemInput) => {
      const prevItem = itemsRef.current.find((i) => i.id === id);
      if (!prevItem) return;
      const now = new Date().toISOString();
      setItems((curr) =>
        curr.map((i) => (i.id === id ? { ...i, ...patch, updatedAt: now } : i)),
      );

      try {
        const updated = await repo.updateItem(id, patch);
        touchBoard(updated.boardId, updated.updatedAt);
        setItems((curr) => {
          const next = curr.map((i) => (i.id === id ? updated : i));
          writeCache(boardsRef.current, next);
          return next;
        });
      } catch (err) {
        setItems((curr) => curr.map((i) => (i.id === id ? prevItem : i)));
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
      const removed = itemsRef.current.find((i) => i.id === id);
      setItems((curr) => curr.filter((i) => i.id !== id));

      try {
        await repo.deleteItem(id);
        if (removed) {
          touchBoard(removed.boardId, new Date().toISOString());
        }
        writeCache(
          boardsRef.current,
          itemsRef.current.filter((i) => i.id !== id),
        );
      } catch (err) {
        if (removed) {
          setItems((curr) => [...curr, removed]);
        }
        handleError(err, 'ลบรายการไม่สำเร็จ');
      }
    },
    [repo, handleError],
  );

  const exportBackup = useCallback((): string => {
    return serializeBackup(boardsRef.current, itemsRef.current);
  }, []);

  const importBackup = useCallback(
    async (jsonText: string) => {
      let parsed;
      try {
        parsed = parseBackup(jsonText);
      } catch (err) {
        notify(err instanceof Error ? err.message : 'นำเข้าไฟล์สำรองไม่สำเร็จ', 'error');
        return;
      }

      if (parsed.boards.length === 0) {
        notify('ไม่พบบอร์ดในไฟล์สำรอง', 'error');
        return;
      }

      const idMap = new Map<string, string>();
      const existingByTitle = new Map(
        boardsRef.current.map((b) => [b.title.trim().toLowerCase(), b.id]),
      );

      let addedBoards = 0;
      let addedItems = 0;

      for (const b of parsed.boards) {
        const matchId = existingByTitle.get(b.title.trim().toLowerCase());
        if (matchId) {
          idMap.set(b.id, matchId);
          continue;
        }
        try {
          const created = await repo.createBoard({
            title: b.title,
            icon: b.icon,
            color: b.color,
            coverUrl: b.coverUrl,
          });
          idMap.set(b.id, created.id);
          existingByTitle.set(created.title.trim().toLowerCase(), created.id);
          addedBoards += 1;
        } catch (err) {
          handleError(err, `สร้างบอร์ด "${b.title}" ไม่สำเร็จ`);
        }
      }

      for (const item of parsed.items) {
        const targetBoardId = idMap.get(item.boardId);
        if (!targetBoardId) continue;
        try {
          await repo.createItem({
            boardId: targetBoardId,
            type: item.type,
            title: item.title,
            url: item.url,
            content: item.content,
            thumbUrl: item.thumbUrl,
            duration: item.duration,
            sizeBytes: item.sizeBytes,
            done: item.done,
          });
          addedItems += 1;
        } catch {
          // continue importing remaining items
        }
      }

      await sync();
      notify(`นำเข้าสำเร็จ: ${addedBoards} บอร์ดใหม่ · ${addedItems} รายการ`, 'success');
    },
    [repo, sync, notify, handleError],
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
      exportBackup,
      importBackup,
      notify,
      dismissToast,
    },
  };
}
