import { useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type TouchEvent } from 'react';
import {
  ArrowLeft,
  ArrowUpDown,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Film,
  Image as ImageIcon,
  Link2,
  Pencil,
  Plus,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import type { UpdateItemInput } from '../../data/repository';
import { downloadDataUrl, isInlineFileDataUrl } from '../../lib/fileData';
import { formatBytes, timeAgo } from '../../lib/format';
import { safeUrl } from '../../lib/detect';
import type { Board, Item, ItemType } from '../../lib/types';
import { BoardIcon } from './BoardIcon';

interface BoardDetailProps {
  board: Board;
  allBoards?: Board[];
  items: Item[];
  onClose: () => void;
  onToggleTask: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onQuickSave: (raw: string, boardId: string) => Promise<unknown>;
  onUpdateItem?: (id: string, patch: UpdateItemInput) => Promise<unknown>;
}

const SORT_STORAGE_KEY = 'keep:item-sort';
type SortOrder = 'newest' | 'oldest';

const TYPE_META: Record<ItemType, { icon: typeof Link2; label: string; plural: string }> = {
  link: { icon: Link2, label: 'Link', plural: 'Links' },
  image: { icon: ImageIcon, label: 'Image', plural: 'Images' },
  video: { icon: Film, label: 'Video', plural: 'Videos' },
  file: { icon: FileText, label: 'File', plural: 'Files' },
  note: { icon: StickyNote, label: 'Note', plural: 'Notes' },
  task: { icon: Check, label: 'Task', plural: 'Tasks' },
};

function readSortOrder(): SortOrder {
  try {
    return localStorage.getItem(SORT_STORAGE_KEY) === 'oldest' ? 'oldest' : 'newest';
  } catch {
    return 'newest';
  }
}

function splitNoteBody(item: Item): string | undefined {
  const raw = item.content;
  if (!raw || raw === item.title) return undefined;
  if (item.type === 'note' && raw.startsWith(item.title)) {
    const rest = raw.slice(item.title.length).replace(/^\r?\n+/, '');
    return rest || undefined;
  }
  return raw;
}

function TypeBadge({ type }: { type: ItemType }) {
  const { icon: Icon, label } = TYPE_META[type];
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-[#EAF1E4] px-2 py-0.5 text-[11px] font-medium text-[#2D4527]">
      <Icon className="h-3 w-3" />
      {label}
    </span>
  );
}

export function BoardDetail({
  board,
  allBoards = [board],
  items,
  onClose,
  onToggleTask,
  onDeleteItem,
  onQuickSave,
  onUpdateItem,
}: BoardDetailProps) {
  const [input, setInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [sortOrder, setSortOrder] = useState<SortOrder>(() => readSortOrder());
  const [typeFilter, setTypeFilter] = useState<'all' | ItemType>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editBoardId, setEditBoardId] = useState(board.id);
  const [savingEdit, setSavingEdit] = useState(false);

  const isTrashed = board.status === 'trashed';
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const activeTargetBoards = useMemo(
    () => allBoards.filter((b) => b.status === 'active'),
    [allBoards],
  );

  const typeCounts = useMemo(() => {
    const map = new Map<ItemType, number>();
    for (const item of items) {
      map.set(item.type, (map.get(item.type) ?? 0) + 1);
    }
    return Array.from(map.entries());
  }, [items]);

  const sortedItems = useMemo(() => {
    const filtered =
      typeFilter === 'all' ? items : items.filter((i) => i.type === typeFilter);
    return [...filtered].sort((a, b) => {
      const ta = Date.parse(a.createdAt) || 0;
      const tb = Date.parse(b.createdAt) || 0;
      if (ta !== tb) {
        return sortOrder === 'newest' ? tb - ta : ta - tb;
      }
      return sortOrder === 'newest' ? b.position - a.position : a.position - b.position;
    });
  }, [items, sortOrder, typeFilter]);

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

  function toggleExpanded(id: string) {
    setExpandedIds((curr) => {
      const next = new Set(curr);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function submitQuickAdd() {
    if (!input.trim()) return;
    setSaving(true);
    const created = await onQuickSave(input.trim(), board.id);
    setSaving(false);
    if (created) setInput('');
  }

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    await submitQuickAdd();
  }

  function handleQuickAddKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      void submitQuickAdd();
    } else if (e.key === 'Enter' && !e.shiftKey && !input.includes('\n')) {
      e.preventDefault();
      void submitQuickAdd();
    }
  }

  async function handleCopyUrl(id: string, url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === id ? null : curr));
      }, 1600);
    } catch {
      // clipboard unavailable
    }
  }

  function startEdit(item: Item) {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditContent(item.content ?? '');
    setEditBoardId(item.boardId);
  }

  async function commitEdit(e: FormEvent, item: Item) {
    e.preventDefault();
    if (!onUpdateItem || !editTitle.trim()) return;
    setSavingEdit(true);
    const patch: UpdateItemInput = {
      title: editTitle.trim(),
      content: editContent,
    };
    if (editBoardId !== item.boardId) {
      patch.boardId = editBoardId;
    }
    await onUpdateItem(item.id, patch);
    setSavingEdit(false);
    setEditingId(null);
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
          <form onSubmit={handleAdd} className="border-b border-[#EFF3E9] bg-[#FAFBF7] px-4 py-3 sm:px-6 sm:py-3.5">
            <div className="flex items-end gap-2">
              <textarea
                rows={input.includes('\n') ? Math.min(5, input.split('\n').length) : 1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleQuickAddKeyDown}
                placeholder="วางลิงก์, พิมพ์โน้ตหลายบรรทัด หรือ [ ] เพิ่มงานใหม่..."
                className="flex-1 resize-none rounded-xl border border-[#DDE4D4] bg-white px-3.5 py-2 text-sm leading-relaxed text-[#1D261C] placeholder-[#7B8877] focus:border-[#4A6B41] focus:ring-2 focus:ring-[#EAF1E4] focus:outline-none"
              />
              <button
                type="submit"
                disabled={saving || !input.trim()}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#4A6B41] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#3B5733] disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                <span>เพิ่ม</span>
              </button>
            </div>
          </form>
        )}

        {typeCounts.length >= 2 && (
          <div className="flex gap-1.5 overflow-x-auto border-b border-[#EFF3E9] bg-white px-4 py-2.5 sm:px-6">
            <button
              type="button"
              onClick={() => setTypeFilter('all')}
              className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                typeFilter === 'all'
                  ? 'bg-[#4A6B41] text-white'
                  : 'bg-[#F4F7F0] text-[#4F5D4D] hover:bg-[#EAF1E4]'
              }`}
            >
              ทั้งหมด ({items.length})
            </button>
            {typeCounts.map(([type, count]) => {
              const active = typeFilter === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setTypeFilter(type)}
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                    active
                      ? 'bg-[#FCEBF0] text-[#A33353]'
                      : 'bg-[#F4F7F0] text-[#4F5D4D] hover:bg-[#EAF1E4]'
                  }`}
                >
                  {TYPE_META[type].plural} ({count})
                </button>
              );
            })}
          </div>
        )}

        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          {sortedItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D4E2C8] bg-[#FAFBF7] p-10 text-center">
              <p className="text-sm font-medium text-[#4F5D4D]">
                {typeFilter === 'all'
                  ? 'ยังไม่มีรายการในบอร์ดนี้'
                  : `ไม่มีรายการประเภท ${TYPE_META[typeFilter].plural} ในบอร์ดนี้`}
              </p>
              <p className="mt-1 text-xs text-[#7B8877]">
                {typeFilter === 'all'
                  ? 'พิมพ์โน้ต วางลิงก์ หรือขึ้นต้นด้วย [ ] เพื่อสร้าง Checklist ได้เลย'
                  : 'ลองเลือกแท็บ "ทั้งหมด" เพื่อดูรายการอื่น'}
              </p>
            </div>
          ) : (
            sortedItems.map((item) => {
              const href = item.url ? safeUrl(item.url) : undefined;
              const isInlineFile = item.type === 'file' && isInlineFileDataUrl(item.content);
              const noteBody = isInlineFile ? undefined : splitNoteBody(item);
              const isLongNote = Boolean(
                noteBody && (noteBody.length > 320 || noteBody.split('\n').length > 6),
              );
              const isExpanded = expandedIds.has(item.id);
              const isEditing = editingId === item.id;

              if (isEditing) {
                return (
                  <form
                    key={item.id}
                    onSubmit={(e) => void commitEdit(e, item)}
                    className="space-y-2.5 rounded-2xl border border-[#4A6B41] bg-[#FAFBF7] p-3.5"
                  >
                    <input
                      type="text"
                      autoFocus
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      aria-label="ชื่อรายการ"
                      className="w-full rounded-xl border border-[#DDE4D4] bg-white px-3 py-2 text-sm font-medium text-[#1D261C] focus:border-[#4A6B41] focus:outline-none"
                    />
                    <textarea
                      rows={Math.min(8, Math.max(3, editContent.split('\n').length + 1))}
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      placeholder="รายละเอียด / โน้ตเพิ่มเติม (ไม่บังคับ)"
                      className="w-full resize-y rounded-xl border border-[#DDE4D4] bg-white px-3 py-2 text-xs leading-relaxed text-[#1D261C] placeholder-[#7B8877] focus:border-[#4A6B41] focus:outline-none"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {activeTargetBoards.length >= 2 ? (
                        <label className="flex items-center gap-1.5 text-[11px] font-medium text-[#4F5D4D]">
                          <span>ย้ายไปบอร์ด:</span>
                          <select
                            value={editBoardId}
                            onChange={(e) => setEditBoardId(e.target.value)}
                            className="rounded-lg border border-[#DDE4D4] bg-white px-2 py-1 text-xs text-[#1D261C] focus:border-[#4A6B41] focus:outline-none"
                          >
                            {activeTargetBoards.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.title}
                              </option>
                            ))}
                          </select>
                        </label>
                      ) : (
                        <span />
                      )}
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-lg px-3 py-1.5 text-xs font-medium text-[#5D6B5A] hover:bg-[#EAF1E4]"
                        >
                          ยกเลิก
                        </button>
                        <button
                          type="submit"
                          disabled={savingEdit || !editTitle.trim()}
                          className="rounded-lg bg-[#4A6B41] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#3B5733] disabled:opacity-50"
                        >
                          บันทึก
                        </button>
                      </div>
                    </div>
                  </form>
                );
              }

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
                        <span className="tabular-nums text-[11px] text-[#7B8877]">
                          {formatBytes(item.sizeBytes)}
                        </span>
                      ) : null}
                    </div>
                    <div
                      data-testid="board-item-title"
                      className={`mt-1 text-sm font-semibold ${
                        item.type === 'task' && item.done
                          ? 'text-[#7B8877] line-through'
                          : 'text-[#1D261C]'
                      }`}
                    >
                      {item.title}
                    </div>
                    {noteBody && (
                      <div className="mt-1.5">
                        <p
                          data-testid="board-item-content"
                          className={`whitespace-pre-wrap break-words rounded-xl bg-[#FAFBF7] px-3 py-2 text-xs leading-relaxed text-[#3E4C3C] ${
                            isLongNote && !isExpanded ? 'line-clamp-6' : ''
                          }`}
                        >
                          {noteBody}
                        </p>
                        {isLongNote && (
                          <button
                            type="button"
                            onClick={() => toggleExpanded(item.id)}
                            className="mt-1 text-[11px] font-semibold text-[#4A6B41] hover:underline"
                          >
                            {isExpanded ? 'ย่อข้อความ' : 'ดูเพิ่มเติม'}
                          </button>
                        )}
                      </div>
                    )}
                    {isInlineFile && item.content && (
                      <div className="mt-2">
                        <button
                          type="button"
                          onClick={() => downloadDataUrl(item.content!, item.title)}
                          aria-label={`ดาวน์โหลด ${item.title}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE4D4] bg-[#FAFBF7] px-3 py-1.5 text-xs font-semibold text-[#2D4527] transition hover:border-[#B6CCA5] hover:bg-[#EAF1E4]"
                        >
                          <Download className="h-3.5 w-3.5 text-[#4A6B41]" />
                          <span>ดาวน์โหลดไฟล์</span>
                        </button>
                      </div>
                    )}
                    {item.type === 'note' && item.content && (
                      <button
                        type="button"
                        onClick={() => void handleCopyUrl(item.id, item.content!)}
                        aria-label={`คัดลอกโน้ต ${item.title}`}
                        className="mt-1.5 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-[#6E7C6B] transition hover:bg-[#EAF1E4] hover:text-[#2D4527]"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check className="h-3 w-3 text-[#4A6B41]" />
                            <span className="text-[#4A6B41]">คัดลอกข้อความแล้ว</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>คัดลอกข้อความ</span>
                          </>
                        )}
                      </button>
                    )}
                    {href && (
                      <div className="mt-1.5 flex items-center gap-2">
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-w-0 items-center gap-1 text-xs font-medium text-[#4A6B41] hover:underline"
                        >
                          <ExternalLink className="h-3 w-3 shrink-0" />
                          <span className="max-w-[220px] truncate">{href}</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => void handleCopyUrl(item.id, href)}
                          aria-label={`คัดลอกลิงก์ ${item.title}`}
                          title="คัดลอกลิงก์"
                          className="inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-[#6E7C6B] transition hover:bg-[#EAF1E4] hover:text-[#2D4527]"
                        >
                          {copiedId === item.id ? (
                            <>
                              <Check className="h-3 w-3 text-[#4A6B41]" />
                              <span className="text-[#4A6B41]">คัดลอกแล้ว</span>
                            </>
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  {!isTrashed && (
                    <div className="flex shrink-0 flex-col gap-1">
                      {onUpdateItem && (
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          aria-label={`แก้ไข ${item.title}`}
                          className="rounded-lg p-1.5 text-[#7B8877] opacity-75 transition hover:bg-[#EAF1E4] hover:text-[#2D4527] group-hover:opacity-100"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteItem(item.id)}
                        aria-label={`ลบ ${item.title}`}
                        className="rounded-lg p-1.5 text-[#7B8877] opacity-75 transition hover:bg-[#FCEBF0] hover:text-[#C44569] group-hover:opacity-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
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
