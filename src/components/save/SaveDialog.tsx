import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, X } from 'lucide-react';
import type { CreateItemInput } from '../../data/repository';
import { compressImage } from '../../lib/image';
import { uploadDecision } from '../../lib/limits';
import type { Board } from '../../lib/types';

interface SaveDialogProps {
  open: boolean;
  boards: Board[];
  initialText?: string;
  onClose: () => void;
  onSaveRaw: (raw: string, boardId: string) => Promise<unknown>;
  onCreateItem: (input: CreateItemInput) => Promise<unknown>;
  onNotify: (text: string, tone?: 'info' | 'success' | 'error') => void;
}

export function SaveDialog({
  open,
  boards,
  initialText = '',
  onClose,
  onSaveRaw,
  onCreateItem,
  onNotify,
}: SaveDialogProps) {
  const activeBoards = useMemo(() => boards.filter((b) => b.status === 'active'), [boards]);
  const [raw, setRaw] = useState(initialText);
  const [boardId, setBoardId] = useState(activeBoards[0]?.id ?? '');
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setRaw(initialText);
    }
  }, [open, initialText]);

  useEffect(() => {
    if (!open) return;
    const stillValid = activeBoards.some((b) => b.id === boardId);
    if (!stillValid) {
      setBoardId(activeBoards[0]?.id ?? '');
    }
  }, [open, boardId, activeBoards]);

  if (!open) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const targetBoard =
      activeBoards.find((b) => b.id === boardId)?.id ?? activeBoards[0]?.id;
    if (!raw.trim() || !targetBoard) return;
    setSaving(true);
    const created = await onSaveRaw(raw.trim(), targetBoard);
    setSaving(false);
    if (created) {
      setRaw('');
      onClose();
    }
  }

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    const targetBoard =
      activeBoards.find((b) => b.id === boardId)?.id ?? activeBoards[0]?.id;
    if (!file || !targetBoard) return;

    const decision = uploadDecision({ type: file.type, size: file.size });
    if (decision === 'reject') {
      onNotify('ไฟล์ที่ไม่ใช่รูปมีขนาดเกิน 1 MB กรุณาวางลิงก์ไฟล์แทน', 'error');
      return;
    }

    setSaving(true);
    try {
      let created: unknown;
      if (decision === 'compress') {
        const { dataUrl, size } = await compressImage(file);
        created = await onCreateItem({
          boardId: targetBoard,
          type: 'image',
          title: file.name,
          thumbUrl: dataUrl,
          sizeBytes: size,
        });
      } else {
        created = await onCreateItem({
          boardId: targetBoard,
          type: 'file',
          title: file.name,
          sizeBytes: file.size,
        });
      }
      if (created) onClose();
    } catch {
      onNotify('ไม่สามารถประมวลผลไฟล์นี้ได้ หรือรูปมีขนาดใหญ่เกินไป', 'error');
    } finally {
      setSaving(false);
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
        aria-label="บันทึกข้อมูลด่วน"
        className="relative z-10 w-full max-w-lg rounded-3xl border border-[#EBE7F8] bg-white p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#1E1B2E]">Universal Save</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิด"
            className="rounded-xl p-1.5 text-[#8B83A6] hover:bg-[#F5F3FF] hover:text-[#1E1B2E]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-1 text-xs text-[#7C7594]">
          วางลิงก์เว็บ, YouTube, โน้ต, หรือขึ้นต้นด้วย{' '}
          <code className="rounded bg-[#F5F3FF] px-1 text-[#5B21B6]">[ ]</code> เพื่อสร้าง Task
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <textarea
            rows={4}
            autoFocus
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            placeholder="https://... หรือจดไอเดียที่นึกออกตอนนี้"
            className="w-full resize-none rounded-2xl border border-[#E5E0F5] bg-[#FAF9FE] p-3.5 text-sm text-[#1E1B2E] placeholder-[#8B83A6] focus:border-[#7C3AED] focus:bg-white focus:ring-2 focus:ring-[#EDE9FE] focus:outline-none"
          />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <label htmlFor="save-board" className="text-xs font-semibold text-[#524B6B]">
                บอร์ด:
              </label>
              <select
                id="save-board"
                value={boardId}
                onChange={(e) => setBoardId(e.target.value)}
                className="rounded-xl border border-[#E5E0F5] bg-white px-3 py-1.5 text-xs font-medium text-[#1E1B2E] focus:border-[#7C3AED] focus:outline-none"
              >
                {activeBoards.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <input
                ref={fileRef}
                type="file"
                className="hidden"
                onChange={handleFileChange}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E0F5] bg-white px-3 py-2 text-xs font-semibold text-[#524B6B] hover:border-[#C4B5FD] hover:bg-[#FAF9FE]"
              >
                <ImagePlus className="h-4 w-4 text-[#7C3AED]" />
                <span>แนบรูป / ไฟล์</span>
              </button>

              <button
                type="submit"
                disabled={saving || !raw.trim() || activeBoards.length === 0}
                className="rounded-xl bg-[#7C3AED] px-5 py-2 text-xs font-semibold text-white shadow-[0_6px_16px_-4px_rgba(124,58,237,0.45)] transition hover:bg-[#6D28D9] disabled:opacity-50"
              >
                {saving ? 'กำลังบันทึก...' : 'บันทึก'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
