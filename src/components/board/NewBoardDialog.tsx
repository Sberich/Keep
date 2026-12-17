import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { CreateBoardInput } from '../../data/repository';
import { safeUrl } from '../../lib/detect';
import type { BoardIconName } from '../../lib/types';
import { BOARD_ICON_OPTIONS, BoardIcon } from './BoardIcon';

const COLOR_OPTIONS = [
  '#7C3AED',
  '#0EA5E9',
  '#6366F1',
  '#D97706',
  '#10B981',
  '#EC4899',
  '#F43F5E',
];

interface NewBoardDialogProps {
  open: boolean;
  onClose: () => void;
  onCreate: (input: CreateBoardInput) => Promise<unknown>;
}

export function NewBoardDialog({ open, onClose, onCreate }: NewBoardDialogProps) {
  const [title, setTitle] = useState('');
  const [icon, setIcon] = useState<BoardIconName>('bookmark');
  const [color, setColor] = useState('#7C3AED');
  const [coverUrl, setCoverUrl] = useState('');
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    const created = await onCreate({
      title: title.trim(),
      icon,
      color,
      coverUrl: coverUrl.trim() ? safeUrl(coverUrl.trim()) : undefined,
    });
    setSaving(false);
    if (created) {
      setTitle('');
      setCoverUrl('');
      onClose();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#1E1B2E]/40 backdrop-blur-[3px]"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="สร้างบอร์ดใหม่"
        className="relative z-10 w-full max-w-md rounded-3xl border border-[#EBE7F8] bg-white p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#1E1B2E]">สร้างบอร์ดใหม่</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิด"
            className="rounded-xl p-1.5 text-[#8B83A6] hover:bg-[#F5F3FF]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="board-title" className="block text-xs font-semibold text-[#524B6B]">
              ชื่อบอร์ด
            </label>
            <input
              id="board-title"
              type="text"
              autoFocus
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="เช่น Reading List, ไอเดียทำคลิป, แพลนเที่ยว..."
              className="mt-1.5 w-full rounded-xl border border-[#E5E0F5] bg-[#FAF9FE] px-3.5 py-2.5 text-sm text-[#1E1B2E] focus:border-[#7C3AED] focus:bg-white focus:ring-2 focus:ring-[#EDE9FE] focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#524B6B]">ไอคอน</span>
            <div className="mt-1.5 grid grid-cols-6 gap-2">
              {BOARD_ICON_OPTIONS.map((opt) => (
                <button
                  key={opt.name}
                  type="button"
                  title={opt.label}
                  onClick={() => setIcon(opt.name)}
                  className={`flex h-10 items-center justify-center rounded-xl border transition ${
                    icon === opt.name
                      ? 'border-[#7C3AED] bg-[#EDE9FE] text-[#5B21B6]'
                      : 'border-[#EBE7F8] bg-white text-[#6E6787] hover:bg-[#FAF9FE]'
                  }`}
                >
                  <BoardIcon name={opt.name} className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#524B6B]">สีประจำบอร์ด</span>
            <div className="mt-1.5 flex items-center gap-2.5">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`สี ${c}`}
                  onClick={() => setColor(c)}
                  className={`h-7 w-7 rounded-full transition ${
                    color === c ? 'ring-2 ring-[#1E1B2E] ring-offset-2' : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="board-cover" className="block text-xs font-semibold text-[#524B6B]">
              ลิงก์ภาพปก (ไม่บังคับ)
            </label>
            <input
              id="board-cover"
              type="url"
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="mt-1.5 w-full rounded-xl border border-[#E5E0F5] bg-[#FAF9FE] px-3.5 py-2 text-sm text-[#1E1B2E] focus:border-[#7C3AED] focus:bg-white focus:ring-2 focus:ring-[#EDE9FE] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-[#6E6787] hover:bg-[#F5F3FF]"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={saving || !title.trim()}
              className="rounded-xl bg-[#7C3AED] px-5 py-2 text-xs font-semibold text-white shadow-[0_6px_16px_-4px_rgba(124,58,237,0.45)] transition hover:bg-[#6D28D9] disabled:opacity-50"
            >
              {saving ? 'กำลังสร้าง...' : 'สร้างบอร์ด'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
