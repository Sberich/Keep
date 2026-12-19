import { useMemo, useRef, useState, type FormEvent, type TouchEvent } from 'react';
import {
  ArrowLeft,
  ArrowUpDown,
  Check,
  ExternalLink,
  FileText,
  Film,
  Image as ImageIcon,
  Link2,
  Plus,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import { formatBytes, timeAgo } from '../../lib/format';
import { safeUrl } from '../../lib/detect';
import type { Board, Item, ItemType } from '../../lib/types';
import { BoardIcon } from './BoardIcon';

interface BoardDetailProps {
  board: Board;
  items: Item[];
  onClose: () => void;
  onToggleTask: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onQuickSave: (raw: string, boardId: string) => Promise<unknown>;
}

function TypeBadge({ type }: { type: ItemType }) {
  const map: Record<ItemType, { icon: typeof Link2; label: string }> = {
    link: { icon: Link2, label: 'Link' },
    image: { icon: ImageIcon, label: 'Image' },
    video: { icon: Film, label: 'Video' },
    file: { icon: FileText, label: 'File' },
    note: { icon: StickyNote, label: 'Note' },
    task: { icon: Check, label: 'Task' },
  };
  const { icon: Icon, label } = map[type];
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-[#EAF1E4] px-2 py-0.5 text-[11px] font-medium text-[#2D4527]">
      <Icon className="h-3 w-3" />
      {label}
    </span>
  );
}

const SORT_STORAGE_KEY = 'keep:item-sort';
type SortOrder = 'newest' | 'oldest';

function readSortOrder(): SortOrder {
  try {
    return localStorage.getItem(SORT_STORAGE_KEY) === 'oldest' ? 'oldest' : 'newest';
  } catch {
    return 'newest';
  }
}

export function BoardDetail({
  board,
  items,
  onClose,
  onToggleTask,
  onDeleteItem,
  onQuickSave,
}: BoardDetailProps) {
  const [input, setInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [sortOrder, setSortOrder] = useState<SortOrder>(() => readSortOrder());
  const isTrashed = board.status === 'trashed';
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => {
      const ta = Date.parse(a.createdAt) || 0;
      const tb = Date.parse(b.createdAt) || 0;
      if (ta !== tb) {
        return sortOrder === 'newest' ? tb - ta : ta - tb;
      }
      return sortOrder === 'newest' ? b.position - a.position : a.position - b.position;
    });
  }, [items, sortOrder]);

  function toggleSort() {
    setSortOrder((prev) => {
      const next: SortOrder = prev === 'newest' ? 'oldest' : 'newest';
      try {
        localStorage.setItem(SORT_STORAGE_KEY, next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  function handleTouchStart(e: TouchEvent) {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  }

  function handleTouchEnd(e: TouchEvent) {
    if (!touchStart.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) > 75 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      onClose();
    }
  }

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    setSaving(true);
    const created = await onQuickSave(input.trim(), board.id);
    setSaving(false);
    if (created) setInput('');
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#1E1B2E]/35 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={board.title}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#E4E8DC] px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              aria-label="ย้อนกลับ"
              className="rounded-xl p-1.5 text-[#4F5D4D] hover:bg-[#F4F7F0] hover:text-[#1D261C] sm:hidden"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
              style={{ backgroundColor: `${board.color}18`, color: board.color }}
            >
              <BoardIcon name={board.icon} className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold text-[#1D261C]">{board.title}</h2>
              <p className="tabular-nums text-xs text-[#6E7C6B]">
                {items.length} items · Updated {timeAgo(board.updatedAt)}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {items.length > 1 && (
              <button
                type="button"
                onClick={toggleSort}
                aria-label="เรียงลำดับรายการ"
                title="สลับเรียงลำดับ ใหม่ → เก่า / เก่า → ใหม่"
                className="inline-flex items-center gap-1 rounded-full border border-[#DDE4D4] bg-[#FAFBF7] px-2.5 py-1.5 text-[11px] font-semibold text-[#4F5D4D] transition hover:border-[#B6CCA5] hover:bg-[#EAF1E4] hover:text-[#2D4527]"
              >
                <ArrowUpDown className="h-3.5 w-3.5 text-[#4A6B41]" />
                <span>{sortOrder === 'newest' ? 'ใหม่ → เก่า' : 'เก่า → ใหม่'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดรายละเอียดบอร์ด"
              className="hidden rounded-xl p-2 text-[#5D6B5A] hover:bg-[#F4F7F0] hover:text-[#1D261C] sm:inline-flex"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {isTrashed ? (
          <div className="border-b border-[#F3C5D3] bg-[#FDF3F6] px-6 py-3 text-xs font-medium text-[#A33353]">
            บอร์ดนี้อยู่ในถังขยะ (อ่านอย่างเดียว) — กู้คืนบอร์ดก่อนหากต้องการแก้ไขรายการ
          </div>
        ) : (
          <form onSubmit={handleAdd} className="border-b border-[#EFF3E9] bg-[#FAFBF7] px-6 py-3.5">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="วางลิงก์, พิมพ์โน้ต หรือ [ ] เพิ่มงานใหม่..."
                className="flex-1 rounded-xl border border-[#DDE4D4] bg-white px-3.5 py-2 text-sm text-[#1D261C] placeholder-[#7B8877] focus:border-[#4A6B41] focus:ring-2 focus:ring-[#EAF1E4] focus:outline-none"
              />
              <button
                type="submit"
                disabled={saving || !input.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#4A6B41] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#3B5733] disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                <span>เพิ่ม</span>
              </button>
            </div>
          </form>
        )}

        <div className="flex-1 space-y-3 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D4E2C8] bg-[#FAFBF7] p-10 text-center">
              <p className="text-sm font-medium text-[#4F5D4D]">ยังไม่มีรายการในบอร์ดนี้</p>
              <p className="mt-1 text-xs text-[#7B8877]">
                พิมพ์โน้ต วางลิงก์ หรือขึ้นต้นด้วย [ ] เพื่อสร้าง Checklist ได้เลย
              </p>
            </div>
          ) : (
            sortedItems.map((item) => {
              const href = item.url ? safeUrl(item.url) : undefined;
              return (
                <div
                  key={item.id}
                  className="group flex items-start gap-3 rounded-2xl border border-[#E4E8DC] bg-white p-3.5 transition hover:border-[#C9D6BE]"
                >
                  {item.type === 'task' ? (
                    <button
                      type="button"
                      disabled={isTrashed}
                      onClick={() => onToggleTask(item.id)}
                      aria-pressed={item.done}
                      aria-label={`ติ๊กงาน ${item.title}`}
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition disabled:cursor-not-allowed disabled:opacity-60 ${
                        item.done
                          ? 'border-[#C44569] bg-[#C44569] text-white'
                          : 'border-[#C7D3BE] bg-white hover:border-[#C44569]'
                      }`}
                    >
                      {item.done && <Check className="h-3 w-3" strokeWidth={3} />}
                    </button>
                  ) : item.thumbUrl ? (
                    <img
                      src={item.thumbUrl}
                      alt={item.title}
                      loading="lazy"
                      className="h-20 w-24 shrink-0 rounded-xl border border-[#E4E8DC] bg-[#F4F7F0] object-cover sm:w-28"
                    />
                  ) : null}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <TypeBadge type={item.type} />
                      {item.sizeBytes ? (
                        <span className="tabular-nums text-[11px] text-[#8B83A6]">
                          {formatBytes(item.sizeBytes)}
                        </span>
                      ) : null}
                    </div>
                    <div
                      data-testid="board-item-title"
                      className={`mt-1 text-sm font-semibold ${
                        item.type === 'task' && item.done
                          ? 'text-[#8B83A6] line-through'
                          : 'text-[#1E1B2E]'
                      }`}
                    >
                      {item.title}
                    </div>
                    {item.content && item.content !== item.title && (
                      <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-[#524B6B]">
                        {item.content}
                      </p>
                    )}
                    {href && (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-[#4A6B41] hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span className="max-w-[300px] truncate">{href}</span>
                      </a>
                    )}
                  </div>

                  {!isTrashed && (
                    <button
                      type="button"
                      onClick={() => onDeleteItem(item.id)}
                      aria-label={`ลบ ${item.title}`}
                      className="rounded-lg p-1.5 text-[#8B83A6] opacity-70 transition hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
