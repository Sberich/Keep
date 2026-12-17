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
    <header className="sticky top-0 z-30 border-b border-[#EBE7F8]/80 bg-[#F6F5FB]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-1 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="เปิดเมนู"
            className="rounded-xl border border-[#EBE7F8] bg-white p-2 text-[#524B6B] shadow-xs hover:bg-[#F5F3FF] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="relative flex w-full max-w-md items-center">
            <Search
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#8B83A6]"
              strokeWidth={2}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search anything..."
              aria-label="ค้นหาบอร์ดและรายการ"
              className="w-full rounded-full border border-[#E6E1F6] bg-white/95 py-2 pr-20 pl-10 text-sm text-[#1E1B2E] placeholder-[#8B83A6] shadow-[0_2px_8px_-2px_rgba(76,29,149,0.06)] transition focus:border-[#7C3AED] focus:ring-2 focus:ring-[#EDE9FE] focus:outline-none"
            />
            <button
              type="button"
              onClick={onOpenPalette}
              title="เปิดหน้าต่างค้นหาด่วน (Ctrl + K)"
              className="absolute right-2.5 rounded-full border border-[#E6E1F6] bg-[#F8F7FC] px-2 py-0.5 text-[11px] font-medium text-[#7C7594] transition hover:border-[#C4B5FD] hover:text-[#5B21B6]"
            >
              Ctrl + K
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenQuickSave}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD6FE] bg-white px-3.5 py-2 text-xs font-semibold text-[#5B21B6] shadow-xs transition hover:border-[#7C3AED] hover:bg-[#F5F3FF] sm:text-sm"
        >
          <Plus className="h-4 w-4" strokeWidth={2.2} />
          <span className="hidden sm:inline">Quick Save</span>
        </button>
      </div>
    </header>
  );
}
