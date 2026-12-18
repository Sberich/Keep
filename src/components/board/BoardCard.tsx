import { useEffect, useRef, useState } from 'react';
import {
  Archive,
  MoreHorizontal,
  Pencil,
  Pin,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { timeAgo } from '../../lib/format';
import type { Board, Item } from '../../lib/types';
import { BoardCover } from './BoardCover';
import { BoardIcon } from './BoardIcon';
import { Checklist } from './Checklist';

interface BoardCardProps {
  board: Board;
  items: Item[];
  onOpen: (boardId: string) => void;
  onToggleTask: (itemId: string) => void;
  onPin: (boardId: string, pinned: boolean) => void;
  onRename: (boardId: string, title: string) => void;
  onStatusChange: (boardId: string, status: Board['status']) => void;
  onDeleteForever: (boardId: string) => void;
}

export function BoardCard({
  board,
  items,
  onOpen,
  onToggleTask,
  onPin,
  onRename,
  onStatusChange,
  onDeleteForever,
}: BoardCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(board.title);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function onDocClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setMenuOpen(false);
    }
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const noteSnippet =
    items.filter((i) => i.type === 'task').length === 0
      ? items.find((i) => i.type === 'note')
      : undefined;

  function commitRename() {
    const trimmed = draftTitle.trim();
    if (trimmed && trimmed !== board.title) {
      onRename(board.id, trimmed);
    } else {
      setDraftTitle(board.title);
    }
    setEditing(false);
  }

  return (
    <article
      tabIndex={0}
      onClick={() => !editing && onOpen(board.id)}
      onKeyDown={(e) => {
        if (!editing && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onOpen(board.id);
        }
      }}
      className="group relative mb-5 break-inside-avoid cursor-pointer rounded-2xl border border-[#E4E8DC] bg-white p-4 shadow-[0_2px_10px_-2px_rgba(45,69,39,0.06)] transition duration-200 hover:-translate-y-0.5 hover:border-[#C9D6BE] hover:shadow-[0_14px_28px_-12px_rgba(45,69,39,0.16)]"
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            style={{
              backgroundColor: `${board.color}18`,
              color: board.color,
            }}
          >
            <BoardIcon name={board.icon} className="h-[18px] w-[18px]" />
          </span>
          <div className="min-w-0">
            {editing ? (
              <input
                type="text"
                autoFocus
                value={draftTitle}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => setDraftTitle(e.target.value)}
                onBlur={commitRename}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitRename();
                  if (e.key === 'Escape') {
                    setDraftTitle(board.title);
                    setEditing(false);
                  }
                }}
                className="w-full rounded-lg border border-[#4A6B41] bg-white px-2 py-0.5 text-sm font-semibold text-[#1D261C] focus:outline-none"
              />
            ) : (
              <h2 className="truncate text-[15px] font-bold tracking-[-0.015em] text-[#1D261C]">
                {board.title}
              </h2>
            )}
            <p className="tabular-nums mt-0.5 text-[11px] font-medium text-[#7B8877]">
              {items.length} {items.length === 1 ? 'item' : 'items'} · Updated{' '}
              {timeAgo(board.updatedAt)}
            </p>
          </div>
        </div>

        <div ref={menuRef} className="relative" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            aria-label={`ตัวเลือกบอร์ด ${board.title}`}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="rounded-lg p-1.5 text-[#7B8877] transition hover:bg-[#F4F7F0] hover:text-[#1D261C]"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 z-20 mt-1 w-44 rounded-xl border border-[#E4E8DC] bg-white p-1.5 shadow-xl">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setDraftTitle(board.title);
                  setEditing(true);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[#2A3528] hover:bg-[#F4F7F0]"
              >
                <Pencil className="h-3.5 w-3.5 text-[#6E7C6B]" />
                <span>เปลี่ยนชื่อ</span>
              </button>

              {board.status === 'active' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onPin(board.id, !board.pinned);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[#2A3528] hover:bg-[#F4F7F0]"
                  >
                    <Pin className="h-3.5 w-3.5 text-[#6E7C6B]" />
                    <span>{board.pinned ? 'เลิกปักหมุด' : 'ปักหมุดไว้บนสุด'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onStatusChange(board.id, 'archived');
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[#2A3528] hover:bg-[#F4F7F0]"
                  >
                    <Archive className="h-3.5 w-3.5 text-[#6E7C6B]" />
                    <span>เก็บเข้า Archive</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onStatusChange(board.id, 'trashed');
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[#C44569] hover:bg-[#FCEBF0]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>ย้ายไปถังขยะ</span>
                  </button>
                </>
              )}

              {board.status !== 'active' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onStatusChange(board.id, 'active');
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[#2A3528] hover:bg-[#F4F7F0]"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-[#6E7C6B]" />
                    <span>กู้คืนบอร์ด</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onDeleteForever(board.id);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[#C44569] hover:bg-[#FCEBF0]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>ลบถาวร</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <BoardCover board={board} items={items} />

      <Checklist items={items} onToggleTask={onToggleTask} />

      {noteSnippet && (
        <p className="mt-3 line-clamp-2 rounded-xl bg-[#FAFBF7] px-3 py-2 text-xs leading-relaxed text-[#4F5D4D]">
          {noteSnippet.content || noteSnippet.title}
        </p>
      )}

      {board.pinned && (
        <div className="mt-3 flex items-center justify-end border-t border-[#EFF3E9] pt-2.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#C44569]">
            <Pin className="h-3 w-3 fill-[#C44569]" />
            Pinned
          </span>
        </div>
      )}
    </article>
  );
}
