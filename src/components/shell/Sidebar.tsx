import {
  Archive,
  CheckSquare,
  FileText,
  Film,
  Home,
  Image,
  LayoutGrid,
  Link2,
  LogOut,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { ItemType } from '../../lib/types';
import { Logo } from './Logo';

export type NavView = 'home' | 'boards' | 'archive' | 'trash';
export type TypeFilter = 'all' | ItemType;

interface SidebarProps {
  view: NavView;
  filter: TypeFilter;
  counts: Record<ItemType | 'all', number>;
  isDemo: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectView: (view: NavView) => void;
  onSelectFilter: (filter: TypeFilter) => void;
  onNewBoard: () => void;
  onLogout: () => void;
}

const NAV_ITEMS: { id: NavView; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'boards', label: 'My Boards', icon: LayoutGrid },
  { id: 'archive', label: 'Archive', icon: Archive },
  { id: 'trash', label: 'Trash', icon: Trash2 },
];

const FILTER_ITEMS: { id: TypeFilter; label: string; icon: typeof Sparkles }[] = [
  { id: 'all', label: 'All Items', icon: Sparkles },
  { id: 'image', label: 'Images', icon: Image },
  { id: 'video', label: 'Videos', icon: Film },
  { id: 'file', label: 'Files', icon: FileText },
  { id: 'link', label: 'Links', icon: Link2 },
  { id: 'task', label: 'Tasks', icon: CheckSquare },
];

export function Sidebar({
  view,
  filter,
  counts,
  isDemo,
  mobileOpen,
  onCloseMobile,
  onSelectView,
  onSelectFilter,
  onNewBoard,
  onLogout,
}: SidebarProps) {
  const content = (
    <div className="flex h-full flex-col bg-white/90 px-4 py-5 backdrop-blur-md">
      <div className="flex items-center justify-between px-1">
        <Logo />
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="ปิดเมนู"
          className="rounded-lg p-1.5 text-[#6E6787] hover:bg-[#F5F3FF] lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <button
        type="button"
        onClick={() => {
          onCloseMobile();
          onNewBoard();
        }}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_6px_16px_-4px_rgba(124,58,237,0.45)] transition hover:bg-[#6D28D9] active:scale-[0.99]"
      >
        <Plus className="h-4 w-4" strokeWidth={2.4} />
        <span>New Board</span>
      </button>

      <nav aria-label="เมนูหลัก" className="mt-5 space-y-1">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = view === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                onSelectView(id);
                onCloseMobile();
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? 'bg-[#EDE9FE] text-[#5B21B6]'
                  : 'text-[#524B6B] hover:bg-[#F5F3FF] hover:text-[#1E1B2E]'
              }`}
            >
              <Icon
                className={`h-[18px] w-[18px] ${active ? 'text-[#7C3AED]' : 'text-[#8B83A6]'}`}
                strokeWidth={1.9}
              />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-7 px-3 text-[11px] font-semibold tracking-wide text-[#8B83A6] uppercase">
        Quick Filters
      </div>

      <div className="mt-2 space-y-0.5">
        {FILTER_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = filter === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                onSelectFilter(id);
                if (view !== 'home' && view !== 'boards') {
                  onSelectView('home');
                }
                onCloseMobile();
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition ${
                active
                  ? 'bg-[#F5F3FF] font-semibold text-[#5B21B6]'
                  : 'font-medium text-[#524B6B] hover:bg-[#F8F7FC] hover:text-[#1E1B2E]'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`h-4 w-4 ${active ? 'text-[#7C3AED]' : 'text-[#8B83A6]'}`}
                  strokeWidth={1.9}
                />
                <span>{label}</span>
              </span>
              <span
                className={`tabular-nums text-xs ${
                  active ? 'font-semibold text-[#7C3AED]' : 'text-[#8B83A6]'
                }`}
              >
                {counts[id] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-auto pt-6">
        <div className="rounded-2xl border border-[#EBE7F8] bg-[#FAF9FE] p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#1E1B2E]">
              {isDemo ? 'Local Mode' : 'Cloudflare D1'}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#059669]">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              Synced
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-[#7C7594]">
            {isDemo
              ? 'ข้อมูลเก็บในเบราว์เซอร์เครื่องนี้'
              : 'ซิงก์ข้ามอุปกรณ์อัตโนมัติ'}
          </p>
          {!isDemo && (
            <button
              type="button"
              onClick={onLogout}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#E5E0F5] bg-white px-2.5 py-1.5 text-xs font-medium text-[#524B6B] transition hover:border-[#D4C9F7] hover:text-[#1E1B2E]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>ออกจากระบบ</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-[248px] shrink-0 border-r border-[#EBE7F8] lg:sticky lg:top-0 lg:block lg:h-screen">
        {content}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#1E1B2E]/30 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full w-[272px] max-w-[85vw] shadow-2xl">
            {content}
          </div>
        </div>
      )}
    </>
  );
}
