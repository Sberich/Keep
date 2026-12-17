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
          ? 'border-[#C44569] bg-[#FCEBF0]/70'
          : 'border-[#CFD9C5] bg-white/75 hover:border-[#4A6B41] hover:bg-white'
      }`}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#C44569] text-white shadow-[0_8px_20px_-6px_rgba(196,69,105,0.5)]">
        {dragging ? <UploadCloud className="h-6 w-6" /> : <Plus className="h-6 w-6" strokeWidth={2.4} />}
      </span>
      <div className="mt-3.5 text-[15px] font-bold text-[#1D261C]">
        {dragging ? 'ปล่อยเพื่อบันทึกทันที' : 'Add New Card'}
      </div>
      <p className="mt-1 max-w-[200px] text-xs leading-relaxed text-[#6E7C6B]">
        Drop files, links, or create a note...
      </p>
    </div>
  );
}
