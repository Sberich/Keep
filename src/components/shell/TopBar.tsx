import { Menu, Plus, Search } from 'lucide-react';

interface TopBarProps {
  query: string;
  onQueryChange: (q: string) => void;
  onOpenPalette: () => void;
  onOpenMobileMenu: () => void;
  onOpenQuickSave: () => void;
}

export function TopBar({
  query,
  onQueryChange,
  onOpenPalette,
  onOpenMobileMenu,
  onOpenQuickSave,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E4E8DC]/85 bg-[#F7F8F3]/88 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-1 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="เปิดเมนู"
            className="rounded-xl border border-[#E4E8DC] bg-white p-2 text-[#4F5D4D] shadow-xs hover:bg-[#F4F7F0] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="relative flex w-full max-w-md items-center">
            <Search
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#7B8877]"
              strokeWidth={2}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search anything..."
              aria-label="ค้นหาบอร์ดและรายการ"
              className="w-full rounded-full border border-[#DDE4D4] bg-white/95 py-2 pr-4 pl-10 text-sm text-[#1D261C] placeholder-[#7B8877] shadow-[0_2px_8px_-2px_rgba(45,69,39,0.06)] transition focus:border-[#4A6B41] focus:ring-2 focus:ring-[#EAF1E4] focus:outline-none sm:pr-20"
            />
            <button
              type="button"
              onClick={onOpenPalette}
              title="เปิดหน้าต่างค้นหาด่วน (Ctrl + K)"
              className="absolute right-2.5 hidden rounded-full border border-[#DDE4D4] bg-[#FAFBF7] px-2 py-0.5 text-[11px] font-medium text-[#6E7C6B] transition hover:border-[#B6CCA5] hover:text-[#2D4527] sm:inline-block"
            >
              Ctrl + K
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenQuickSave}
          aria-label="บันทึกข้อมูลด่วน"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#F3C5D3] bg-[#FDF3F6] px-3.5 py-2 text-xs font-semibold text-[#A33353] shadow-xs transition hover:border-[#C44569] hover:bg-[#FCEBF0] sm:text-sm"
        >
          <Plus className="h-4 w-4" strokeWidth={2.2} />
          <span className="hidden sm:inline">Quick Save</span>
        </button>
      </div>
    </header>
  );
}
