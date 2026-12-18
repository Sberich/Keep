import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckSquare, FileText, Film, Image, Link2, Search, StickyNote, X } from 'lucide-react';
import { searchAll } from '../../lib/search';
import type { Board, Item, ItemType } from '../../lib/types';
import { BoardIcon } from '../board/BoardIcon';

interface CommandPaletteProps {
  open: boolean;
  boards: Board[];
  items: Item[];
  onClose: () => void;
  onSelectBoard: (boardId: string) => void;
}

type ResultEntry =
  | { kind: 'board'; board: Board }
  | { kind: 'item'; item: Item; boardTitle: string };

function ItemIcon({ type }: { type: ItemType }) {
  const cls = 'h-4 w-4 text-[#4A6B41]';
  switch (type) {
    case 'image':
      return <Image className={cls} />;
    case 'video':
      return <Film className={cls} />;
    case 'file':
      return <FileText className={cls} />;
    case 'task':
      return <CheckSquare className={cls} />;
    case 'note':
      return <StickyNote className={cls} />;
    default:
      return <Link2 className={cls} />;
  }
}

export function CommandPalette({
  open,
  boards,
  items,
  onClose,
  onSelectBoard,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);

  const boardMap = useMemo(() => new Map(boards.map((b) => [b.id, b])), [boards]);

  const entries = useMemo<ResultEntry[]>(() => {
    const activeBoards = boards.filter((b) => b.status !== 'trashed');
    const activeIds = new Set(activeBoards.map((b) => b.id));
    const activeItems = items.filter((i) => activeIds.has(i.boardId));
    const { boards: matchedBoards, items: matchedItems } = searchAll(
      query,
      activeBoards,
      activeItems,
    );

    const list: ResultEntry[] = [];
    for (const b of matchedBoards.slice(0, 6)) {
      list.push({ kind: 'board', board: b });
    }
    for (const item of matchedItems.slice(0, 10)) {
      list.push({
        kind: 'item',
        item,
        boardTitle: boardMap.get(item.boardId)?.title ?? 'Board',
      });
    }
    return list;
  }, [query, boards, items, boardMap]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
    }
  }, [open]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  const safeIdx = entries.length > 0 ? Math.min(activeIdx, entries.length - 1) : 0;

  if (!open) return null;

  function pick(entry: ResultEntry) {
    if (entry.kind === 'board') {
      onSelectBoard(entry.board.id);
    } else {
      onSelectBoard(entry.item.boardId);
    }
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
      <div
        className="fixed inset-0 bg-[#1E1B2E]/40 backdrop-blur-[3px]"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="ค้นหาด่วน"
        className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-[#DDE4D4] bg-white shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-[#EFF3E9] px-4 py-3.5">
          <Search className="h-5 w-5 text-[#4A6B41]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIdx((i) => Math.min(entries.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIdx((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter' && entries[safeIdx]) {
                e.preventDefault();
                pick(entries[safeIdx]);
              } else if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
              }
            }}
            placeholder="พิมพ์คำค้นหา บอร์ด ลิงก์ โน้ต หรือ Task..."
            className="flex-1 text-sm text-[#1E1B2E] placeholder-[#8B83A6] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างค้นหา"
            className="rounded-lg p-1 text-[#8B83A6] hover:bg-[#F5F3FF] hover:text-[#1E1B2E]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {entries.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#7C7594]">
              ไม่พบรายการที่ตรงกับ &ldquo;{query}&rdquo;
            </div>
          ) : (
            <ul className="space-y-1">
              {entries.map((entry, idx) => {
                const selected = idx === safeIdx;
                const prevKind = idx > 0 ? entries[idx - 1].kind : null;
                const showHeader = entry.kind !== prevKind;
                if (entry.kind === 'board') {
                  return (
                    <li key={`b-${entry.board.id}`}>
                      {showHeader && (
                        <div className="px-3 pt-1.5 pb-1 text-[11px] font-semibold tracking-wide text-[#7B8877] uppercase">
                          Boards
                        </div>
                      )}
                      <button
                        type="button"
                        onMouseEnter={() => setActiveIdx(idx)}
                        onClick={() => pick(entry)}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition ${
                          selected ? 'bg-[#EAF1E4] text-[#2D4527]' : 'text-[#1D261C] hover:bg-[#FAFBF7]'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                            style={{
                              backgroundColor: `${entry.board.color}1A`,
                              color: entry.board.color,
                            }}
                          >
                            <BoardIcon name={entry.board.icon} className="h-4 w-4" />
                          </span>
                          <span className="truncate text-sm font-semibold">{entry.board.title}</span>
                        </span>
                        <span className="flex items-center gap-1 text-[11px] font-medium text-[#7C7594]">
                          Board
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </button>
                    </li>
                  );
                }

                return (
                  <li key={`i-${entry.item.id}`}>
                    {showHeader && (
                      <div className="px-3 pt-2 pb-1 text-[11px] font-semibold tracking-wide text-[#7B8877] uppercase">
                        Items
                      </div>
                    )}
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => pick(entry)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition ${
                        selected ? 'bg-[#EDE9FE] text-[#5B21B6]' : 'text-[#1E1B2E] hover:bg-[#F8F7FC]'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F4F7F0]">
                          <ItemIcon type={entry.item.type} />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium">
                            {entry.item.title}
                          </span>
                          <span className="block truncate text-[11px] text-[#7C7594]">
                            in {entry.boardTitle}
                          </span>
                        </span>
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#8B83A6]" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#EFF3E9] bg-[#FAFBF7] px-4 py-2 text-[11px] text-[#6E7C6B]">
          <span>↑↓ เลือก · Enter เปิดบอร์ด</span>
          <span>Esc ปิด</span>
        </div>
      </div>
    </div>
  );
}
