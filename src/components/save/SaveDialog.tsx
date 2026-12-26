import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, X } from 'lucide-react';
import type { CreateItemInput } from '../../data/repository';
import { readFileAsDataUrl } from '../../lib/fileData';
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
      } else if (decision === 'inline') {
        const dataUrl = await readFileAsDataUrl(file);
        created = await onCreateItem({
          boardId: targetBoard,
          type: 'file',
          title: file.name,
          content: dataUrl,
          sizeBytes: file.size,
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
        className="relative z-10 w-full max-w-lg rounded-3xl border border-[#E4E8DC] bg-white p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#1D261C]">Universal Save</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิด"
            className="rounded-xl p-1.5 text-[#7B8877] hover:bg-[#F4F7F0] hover:text-[#1D261C]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-1 text-xs text-[#6E7C6B]">
          วางลิงก์เว็บ, YouTube, โน้ต, หรือขึ้นต้นด้วย{' '}
          <code className="rounded bg-[#EAF1E4] px-1 text-[#2D4527]">[ ]</code> เพื่อสร้าง Task
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <textarea
            rows={4}
            autoFocus
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            placeholder="https://... หรือจดไอเดียที่นึกออกตอนนี้"
            className="w-full resize-none rounded-2xl border border-[#DDE4D4] bg-[#FAFBF7] p-3.5 text-sm text-[#1D261C] placeholder-[#7B8877] focus:border-[#4A6B41] focus:bg-white focus:ring-2 focus:ring-[#EAF1E4] focus:outline-none"
          />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <label htmlFor="save-board" className="text-xs font-semibold text-[#4F5D4D]">
                บอร์ด:
              </label>
              <select
                id="save-board"
                value={boardId}
                onChange={(e) => setBoardId(e.target.value)}
                className="rounded-xl border border-[#DDE4D4] bg-white px-3 py-1.5 text-xs font-medium text-[#1D261C] focus:border-[#4A6B41] focus:outline-none"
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDE4D4] bg-white px-3 py-2 text-xs font-semibold text-[#4F5D4D] hover:border-[#B6CCA5] hover:bg-[#FAFBF7]"
              >
                <ImagePlus className="h-4 w-4 text-[#C44569]" />
                <span>แนบรูป / ไฟล์</span>
              </button>

              <button
                type="submit"
                disabled={saving || !raw.trim() || activeBoards.length === 0}
                className="rounded-xl bg-[#4A6B41] px-5 py-2 text-xs font-semibold text-white shadow-[0_6px_16px_-4px_rgba(74,107,65,0.45)] transition hover:bg-[#3B5733] disabled:opacity-50"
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
