import { Home, LayoutGrid, Plus, Search } from 'lucide-react';
import type { NavView } from './Sidebar';

interface MobileNavProps {
  view: NavView;
  searchOpen: boolean;
  onSelectView: (v: NavView) => void;
  onOpenPalette: () => void;
  onOpenQuickSave: () => void;
}

export function MobileNav({
  view,
  searchOpen,
  onSelectView,
  onOpenPalette,
  onOpenQuickSave,
}: MobileNavProps) {
  const isHome = !searchOpen && view === 'home';
  const isBoards = !searchOpen && (view === 'boards' || view === 'archive' || view === 'trash');

  return (
    <nav
      aria-label="แถบนำทางมือถือ"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E4E8DC] bg-white/95 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_-6px_rgba(29,38,28,0.08)] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 items-center gap-1">
        <button
          type="button"
          onClick={() => onSelectView('home')}
          aria-current={isHome ? 'page' : undefined}
          className={`relative flex flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[11px] transition ${
            isHome
              ? 'bg-[#EAF1E4] font-bold text-[#2D4527]'
              : 'font-medium text-[#7B8877] hover:bg-[#F4F7F0]'
          }`}
        >
          {isHome && (
            <span className="absolute top-0 h-[3px] w-7 rounded-full bg-[#4A6B41]" />
          )}
          <Home className="h-5 w-5" strokeWidth={isHome ? 2.4 : 1.8} />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={onOpenPalette}
          aria-current={searchOpen ? 'page' : undefined}
          className={`relative flex flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[11px] transition ${
            searchOpen
              ? 'bg-[#EAF1E4] font-bold text-[#2D4527]'
              : 'font-medium text-[#7B8877] hover:bg-[#F4F7F0]'
          }`}
        >
          {searchOpen && (
            <span className="absolute top-0 h-[3px] w-7 rounded-full bg-[#4A6B41]" />
          )}
          <Search className="h-5 w-5" strokeWidth={searchOpen ? 2.4 : 1.8} />
          <span>Search</span>
        </button>

        <button
          type="button"
          onClick={onOpenQuickSave}
          className="flex flex-col items-center gap-0.5 rounded-2xl py-1 text-[11px] font-semibold text-[#C44569] active:scale-95"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C44569] text-white shadow-[0_4px_12px_-2px_rgba(196,69,105,0.5)]">
            <Plus className="h-4 w-4" strokeWidth={2.6} />
          </span>
          <span>Save</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectView('boards')}
          aria-current={isBoards ? 'page' : undefined}
          className={`relative flex flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[11px] transition ${
            isBoards
              ? 'bg-[#EAF1E4] font-bold text-[#2D4527]'
              : 'font-medium text-[#7B8877] hover:bg-[#F4F7F0]'
          }`}
        >
          {isBoards && (
            <span className="absolute top-0 h-[3px] w-7 rounded-full bg-[#4A6B41]" />
          )}
          <LayoutGrid className="h-5 w-5" strokeWidth={isBoards ? 2.4 : 1.8} />
          <span>Boards</span>
        </button>
      </div>
    </nav>
  );
}
