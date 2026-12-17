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
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(100, storagePct));
  const dashOffset = circumference - (pct / 100) * circumference;

  return (
    <section
      aria-label="สรุปภาพรวม"
      className="relative overflow-hidden rounded-3xl border border-[#E5DFF7] shadow-[0_12px_32px_-14px_rgba(76,29,149,0.22)]"
    >
      <img
        src="/hero.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#2D235C]/75 via-[#3B2E7A]/40 to-[#2D235C]/15" />

      <div className="relative z-10 flex flex-col justify-between gap-6 p-6 sm:p-7 xl:flex-row xl:items-center">
        <div className="max-w-md">
          <h1 className="text-2xl font-bold tracking-[-0.025em] text-white sm:text-[30px]">
            Welcome back!
          </h1>
          <p className="mt-1.5 text-sm font-medium text-white/90 sm:text-base">
            เก็บทุกสิ่งที่น่าสนใจ ไว้ในที่เดียว
          </p>
          <button
            type="button"
            onClick={onNewBoard}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#5B21B6] shadow-[0_6px_18px_-4px_rgba(30,27,46,0.3)] transition hover:bg-[#FAF8FF] active:scale-[0.98]"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#7C3AED] text-white">
              <Plus className="h-3.5 w-3.5" strokeWidth={2.6} />
            </span>
            <span>สร้างบอร์ดใหม่</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/60 bg-white/84 p-3.5 shadow-[0_8px_24px_-8px_rgba(30,27,46,0.18)] backdrop-blur-md sm:grid-cols-4 sm:gap-4 sm:px-5 sm:py-4">
          <div className="flex flex-col justify-between border-[#E6E0F7] sm:border-r sm:pr-4">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EDE9FE] text-[#7C3AED]">
              <Bookmark className="h-4 w-4" strokeWidth={2.1} />
            </span>
            <div className="mt-2.5">
              <div className="tabular-nums text-xl font-bold leading-none text-[#1E1B2E]">
                {boardsCount}
              </div>
              <div className="mt-1 text-[11px] font-medium text-[#6E6787]">Boards</div>
            </div>
          </div>

          <div className="flex flex-col justify-between border-[#E6E0F7] sm:border-r sm:pr-4">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EDE9FE] text-[#6D28D9]">
              <Database className="h-4 w-4" strokeWidth={2.1} />
            </span>
            <div className="mt-2.5">
              <div className="tabular-nums text-xl font-bold leading-none text-[#1E1B2E]">
                {formatBytes(usedBytes)}
              </div>
              <div className="mt-1 text-[11px] font-medium text-[#6E6787]">Used</div>
            </div>
          </div>

          <div className="flex flex-col justify-between border-[#E6E0F7] sm:border-r sm:pr-4">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Check className="h-4 w-4" strokeWidth={2.4} />
            </span>
            <div className="mt-2.5">
              <div className="tabular-nums text-xl font-bold leading-none text-[#1E1B2E]">
                {completedCount}
              </div>
              <div className="mt-1 text-[11px] font-medium text-[#6E6787]">Completed</div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center">
            <div className="relative h-16 w-16">
              <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke="#E5E0F5"
                  strokeWidth="5.5"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-500"
                />
              </svg>
              <span className="tabular-nums absolute inset-0 flex items-center justify-center text-sm font-bold text-[#1E1B2E]">
                {pct}%
              </span>
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-[#6E6787]">Storage</div>
          </div>
        </div>
      </div>
    </section>
  );
}
