import { Bookmark, Check, Database, Plus } from 'lucide-react';
import { formatBytes } from '../lib/format';

interface HeroProps {
  boardsCount: number;
  usedBytes: number;
  completedCount: number;
  storagePct: number;
  onNewBoard: () => void;
}

export function Hero({
  boardsCount,
  usedBytes,
  completedCount,
  storagePct,
  onNewBoard,
}: HeroProps) {
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(100, storagePct));
  const dashOffset = circumference - (pct / 100) * circumference;

  return (
    <section
      aria-label="สรุปภาพรวม"
      className="relative overflow-hidden rounded-3xl border border-[#DCE3D3] shadow-[0_12px_32px_-14px_rgba(45,69,39,0.22)]"
    >
      <img
        src="/hero.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#1E2E1B]/80 via-[#2E4229]/45 to-[#3A202B]/15" />

      <div className="relative z-10 flex flex-col justify-between gap-4 p-4 sm:gap-6 sm:p-7 xl:flex-row xl:items-center">
        <div className="flex items-center justify-between gap-3 sm:block sm:max-w-md">
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-[-0.025em] text-white sm:text-[30px]">
              Welcome back!
            </h1>
            <p className="mt-0.5 text-xs font-medium text-white/90 sm:mt-1.5 sm:text-base">
              เก็บทุกสิ่งที่น่าสนใจ ไว้ในที่เดียว
            </p>
          </div>
          <button
            type="button"
            onClick={onNewBoard}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#2D4527] shadow-[0_6px_18px_-4px_rgba(29,38,28,0.3)] transition hover:bg-[#FAFBF7] active:scale-[0.98] sm:mt-4 sm:gap-2 sm:px-4 sm:py-2 sm:text-sm"
          >
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#C44569] text-white sm:h-5 sm:w-5">
              <Plus className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={2.6} />
            </span>
            <span>สร้างบอร์ดใหม่</span>
          </button>
        </div>

        <div
          data-testid="hero-stats"
          className="grid grid-cols-4 items-center gap-1.5 rounded-2xl border border-white/65 bg-white/88 px-2.5 py-2.5 shadow-[0_8px_24px_-8px_rgba(29,38,28,0.18)] backdrop-blur-md sm:gap-4 sm:px-5 sm:py-4"
        >
          <div className="flex flex-col items-center justify-center border-r border-[#E4E8DC] pr-1.5 text-center sm:items-start sm:pr-4 sm:text-left">
            <span className="hidden h-8 w-8 items-center justify-center rounded-xl bg-[#EAF1E4] text-[#4A6B41] sm:flex">
              <Bookmark className="h-4 w-4" strokeWidth={2.1} />
            </span>
            <div className="sm:mt-2.5">
              <div className="tabular-nums text-base font-bold leading-none text-[#1D261C] sm:text-xl">
                {boardsCount}
              </div>
              <div className="mt-1 text-[10px] font-medium text-[#5D6B5A] sm:text-[11px]">
                Boards
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center border-r border-[#E4E8DC] pr-1.5 text-center sm:items-start sm:pr-4 sm:text-left">
            <span className="hidden h-8 w-8 items-center justify-center rounded-xl bg-[#EAF1E4] text-[#3B5733] sm:flex">
              <Database className="h-4 w-4" strokeWidth={2.1} />
            </span>
            <div className="sm:mt-2.5">
              <div className="tabular-nums truncate text-base font-bold leading-none text-[#1D261C] sm:text-xl">
                {formatBytes(usedBytes)}
              </div>
              <div className="mt-1 text-[10px] font-medium text-[#5D6B5A] sm:text-[11px]">
                Used
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center border-r border-[#E4E8DC] pr-1.5 text-center sm:items-start sm:pr-4 sm:text-left">
            <span className="hidden h-8 w-8 items-center justify-center rounded-xl bg-[#FCEBF0] text-[#C44569] sm:flex">
              <Check className="h-4 w-4" strokeWidth={2.4} />
            </span>
            <div className="sm:mt-2.5">
              <div className="tabular-nums text-base font-bold leading-none text-[#1D261C] sm:text-xl">
                {completedCount}
              </div>
              <div className="mt-1 text-[10px] font-medium text-[#5D6B5A] sm:text-[11px]">
                Done
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center">
            <div className="relative h-9 w-9 sm:h-16 sm:w-16">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 64 64">
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke="#E4E8DC"
                  strokeWidth="6"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke="#C44569"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-500"
                />
              </svg>
              <span className="tabular-nums absolute inset-0 flex items-center justify-center text-[10px] font-bold text-[#1D261C] sm:text-sm">
                {pct}%
              </span>
            </div>
            <div className="mt-0.5 text-[10px] font-medium text-[#5D6B5A] sm:text-[11px]">
              Storage
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
