import { Home, LayoutGrid, Plus, Search } from 'lucide-react';
import type { NavView } from './Sidebar';

interface MobileNavProps {
  view: NavView;
  onSelectView: (v: NavView) => void;
  onOpenPalette: () => void;
  onOpenQuickSave: () => void;
}

export function MobileNav({
  view,
  onSelectView,
  onOpenPalette,
  onOpenQuickSave,
}: MobileNavProps) {
  return (
    <nav
      aria-label="แถบนำทางมือถือ"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E4E8DC] bg-white/95 px-2 py-1.5 backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 items-center">
        <button
          type="button"
          onClick={() => onSelectView('home')}
          className={`flex flex-col items-center gap-0.5 py-1 text-[11px] font-medium ${
            view === 'home' ? 'text-[#4A6B41]' : 'text-[#7B8877]'
          }`}
        >
          <Home className="h-5 w-5" strokeWidth={1.9} />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={onOpenPalette}
          className="flex flex-col items-center gap-0.5 py-1 text-[11px] font-medium text-[#7B8877]"
        >
          <Search className="h-5 w-5" strokeWidth={1.9} />
          <span>Search</span>
        </button>

        <button
          type="button"
          onClick={onOpenQuickSave}
          className="flex flex-col items-center gap-0.5 py-1 text-[11px] font-semibold text-[#C44569]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C44569] text-white shadow-sm">
            <Plus className="h-4 w-4" strokeWidth={2.5} />
          </span>
          <span>Save</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectView('boards')}
          className={`flex flex-col items-center gap-0.5 py-1 text-[11px] font-medium ${
            view === 'boards' ? 'text-[#4A6B41]' : 'text-[#7B8877]'
          }`}
        >
          <LayoutGrid className="h-5 w-5" strokeWidth={1.9} />
          <span>Boards</span>
        </button>
      </div>
    </nav>
  );
}
