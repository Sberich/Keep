import { useState, type DragEvent } from 'react';
import { Plus, UploadCloud } from 'lucide-react';

interface AddCardProps {
  onOpenSave: (prefill?: string) => void;
  onDropFiles: (files: FileList) => void;
}

export function AddCard({ onOpenSave, onDropFiles }: AddCardProps) {
  const [dragging, setDragging] = useState(false);

  function handleDragOver(e: DragEvent) {
    e.preventDefault();
    setDragging(true);
  }

  function handleDragLeave() {
    setDragging(false);
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onDropFiles(e.dataTransfer.files);
      return;
    }
    const text = e.dataTransfer.getData('text/plain');
    if (text.trim()) {
      onOpenSave(text.trim());
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpenSave()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenSave();
        }
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`mb-5 flex min-h-[210px] break-inside-avoid cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${
        dragging
          ? 'border-[#7C3AED] bg-[#EDE9FE]/70'
          : 'border-[#D8D0F2] bg-white/70 hover:border-[#7C3AED] hover:bg-white'
      }`}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#7C3AED] text-white shadow-[0_8px_20px_-6px_rgba(124,58,237,0.55)]">
        {dragging ? <UploadCloud className="h-6 w-6" /> : <Plus className="h-6 w-6" strokeWidth={2.4} />}
      </span>
      <div className="mt-3.5 text-[15px] font-bold text-[#1E1B2E]">
        {dragging ? 'ปล่อยเพื่อบันทึกทันที' : 'Add New Card'}
      </div>
      <p className="mt-1 max-w-[200px] text-xs leading-relaxed text-[#7C7594]">
        Drop files, links, or create a note...
      </p>
    </div>
  );
}
