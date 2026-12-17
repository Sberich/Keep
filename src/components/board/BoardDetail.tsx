import { useState, type FormEvent } from 'react';
import {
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
    <span className="inline-flex items-center gap-1 rounded-md bg-[#F5F3FF] px-2 py-0.5 text-[11px] font-medium text-[#5B21B6]">
      <Icon className="h-3 w-3" />
      {label}
    </span>
  );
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
        className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#EBE7F8] px-6 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
              style={{ backgroundColor: `${board.color}18`, color: board.color }}
            >
              <BoardIcon name={board.icon} className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold text-[#1E1B2E]">{board.title}</h2>
              <p className="tabular-nums text-xs text-[#7C7594]">
                {items.length} items · Updated {timeAgo(board.updatedAt)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดรายละเอียดบอร์ด"
            className="rounded-xl p-2 text-[#6E6787] hover:bg-[#F5F3FF] hover:text-[#1E1B2E]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleAdd} className="border-b border-[#F2EFFB] bg-[#FAF9FE] px-6 py-3.5">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="วางลิงก์, พิมพ์โน้ต หรือ [ ] เพิ่มงานใหม่..."
              className="flex-1 rounded-xl border border-[#E5E0F5] bg-white px-3.5 py-2 text-sm text-[#1E1B2E] placeholder-[#8B83A6] focus:border-[#7C3AED] focus:ring-2 focus:ring-[#EDE9FE] focus:outline-none"
            />
            <button
              type="submit"
              disabled={saving || !input.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#6D28D9] disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span>เพิ่ม</span>
            </button>
          </div>
        </form>

        <div className="flex-1 space-y-3 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DDD6FE] bg-[#FAF9FE] p-10 text-center">
              <p className="text-sm font-medium text-[#524B6B]">ยังไม่มีรายการในบอร์ดนี้</p>
              <p className="mt-1 text-xs text-[#8B83A6]">
                พิมพ์โน้ต วางลิงก์ หรือขึ้นต้นด้วย [ ] เพื่อสร้าง Checklist ได้เลย
              </p>
            </div>
          ) : (
            items.map((item) => {
              const href = item.url ? safeUrl(item.url) : undefined;
              return (
                <div
                  key={item.id}
                  className="group flex items-start gap-3 rounded-2xl border border-[#EBE7F8] bg-white p-3.5 transition hover:border-[#D7CEF7]"
                >
                  {item.type === 'task' ? (
                    <button
                      type="button"
                      onClick={() => onToggleTask(item.id)}
                      aria-pressed={item.done}
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                        item.done
                          ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                          : 'border-[#CFC7E8] bg-white hover:border-[#7C3AED]'
                      }`}
                    >
                      {item.done && <Check className="h-3 w-3" strokeWidth={3} />}
                    </button>
                  ) : item.thumbUrl ? (
                    <img
                      src={item.thumbUrl}
                      alt={item.title}
                      className="h-14 w-14 shrink-0 rounded-xl object-cover"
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
                        className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-[#7C3AED] hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span className="max-w-[300px] truncate">{href}</span>
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    aria-label={`ลบ ${item.title}`}
                    className="rounded-lg p-1.5 text-[#8B83A6] opacity-70 transition hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
