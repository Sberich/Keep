import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { BoardCard } from './components/board/BoardCard';
import { BoardDetail } from './components/board/BoardDetail';
import { NewBoardDialog } from './components/board/NewBoardDialog';
import { Hero } from './components/Hero';
import { LoginScreen } from './components/LoginScreen';
import { AddCard } from './components/save/AddCard';
import { SaveDialog } from './components/save/SaveDialog';
import { CommandPalette } from './components/search/CommandPalette';
import { MobileNav } from './components/shell/MobileNav';
import { Sidebar, type NavView, type TypeFilter } from './components/shell/Sidebar';
import { TopBar } from './components/shell/TopBar';
import { createRepository, isDemoMode } from './data';
import { useBackNavigation } from './hooks/useBackNavigation';
import { useHotkeys } from './hooks/useHotkey';
import { useInstallPrompt } from './hooks/useInstallPrompt';
import { readFileAsDataUrl } from './lib/fileData';
import { compressImage } from './lib/image';
import { uploadDecision } from './lib/limits';
import { searchAll } from './lib/search';
import { countByType, dashboardStats } from './lib/stats';
import { useKeepStore } from './state/useKeepStore';

const repo = createRepository();

export default function App() {
  const { boards, items, status, toast, actions } = useKeepStore(repo);
  const { canInstall, install } = useInstallPrompt();

  const [view, setView] = useState<NavView>('home');
  const [filter, setFilter] = useState<TypeFilter>('all');
  const [query, setQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [newBoardOpen, setNewBoardOpen] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [savePrefill, setSavePrefill] = useState('');
  const [activeBoardId, setActiveBoardId] = useState<string | null>(null);

  const openSave = useCallback((prefill = '') => {
    setSavePrefill(prefill);
    setSaveOpen(true);
  }, []);

  const closeTopOverlay = useCallback(() => {
    if (paletteOpen) setPaletteOpen(false);
    else if (saveOpen) setSaveOpen(false);
    else if (newBoardOpen) setNewBoardOpen(false);
    else if (activeBoardId) setActiveBoardId(null);
    else if (mobileMenuOpen) setMobileMenuOpen(false);
  }, [paletteOpen, saveOpen, newBoardOpen, activeBoardId, mobileMenuOpen]);

  const hasOverlay =
    paletteOpen || saveOpen || newBoardOpen || Boolean(activeBoardId) || mobileMenuOpen;

  useBackNavigation(hasOverlay, closeTopOverlay);
  useBackNavigation(
    !hasOverlay && (view !== 'home' || filter !== 'all'),
    useCallback(() => {
      setFilter('all');
      setView('home');
    }, []),
  );

  useHotkeys(
    useMemo(
      () => ({
        onOpenSearch: () => setPaletteOpen(true),
        onEscape: closeTopOverlay,
      }),
      [closeTopOverlay],
    ),
  );

  // Global paste shortcut for Universal Save when not typing in an input or modal
  useEffect(() => {
    if (status !== 'ready' || saveOpen || newBoardOpen || paletteOpen) return;
    async function onPaste(e: ClipboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const files = e.clipboardData?.files;
      const firstActive = boards.find((b) => b.status === 'active');
      if (files && files.length > 0) {
        if (!firstActive) {
          actions.notify('กรุณาสร้างบอร์ดก่อนวางไฟล์', 'error');
          return;
        }
        const file = files[0];
        const decision = uploadDecision({ type: file.type, size: file.size });
        if (decision === 'reject') {
          actions.notify(`${file.name} ใหญ่เกิน 1 MB กรุณาวางลิงก์ไฟล์แทน`, 'error');
          return;
        }
        if (decision === 'compress') {
          try {
            const { dataUrl, size } = await compressImage(file);
            await actions.createItem({
              boardId: firstActive.id,
              type: 'image',
              title: file.name || 'Pasted image',
              thumbUrl: dataUrl,
              sizeBytes: size,
            });
          } catch {
            actions.notify('ไม่สามารถย่อรูปที่วางได้ หรือรูปใหญ่เกินไป', 'error');
          }
          return;
        }
        if (decision === 'inline') {
          try {
            const dataUrl = await readFileAsDataUrl(file);
            await actions.createItem({
              boardId: firstActive.id,
              type: 'file',
              title: file.name || 'Pasted file',
              content: dataUrl,
              sizeBytes: file.size,
            });
          } catch {
            actions.notify(`ไม่สามารถอ่านไฟล์ ${file.name} ได้`, 'error');
          }
          return;
        }
        await actions.createItem({
          boardId: firstActive.id,
          type: 'file',
          title: file.name || 'Pasted file',
          sizeBytes: file.size,
        });
        return;
      }

      const text = e.clipboardData?.getData('text/plain')?.trim();
      if (text) {
        openSave(text);
      }
    }

    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [status, saveOpen, newBoardOpen, paletteOpen, boards, actions, openSave]);

  const activeBoardIds = useMemo(
    () => new Set(boards.filter((b) => b.status === 'active').map((b) => b.id)),
    [boards],
  );

  const activeItems = useMemo(
    () => items.filter((i) => activeBoardIds.has(i.boardId)),
    [items, activeBoardIds],
  );

  const counts = useMemo(() => countByType(activeItems), [activeItems]);
  const stats = useMemo(() => dashboardStats(boards, items), [boards, items]);

  const itemsByBoard = useMemo(() => {
    const map = new Map<string, typeof items>();
    for (const item of items) {
      const list = map.get(item.boardId) ?? [];
      list.push(item);
      map.set(item.boardId, list);
    }
    return map;
  }, [items]);

  const visibleBoards = useMemo(() => {
    const targetStatus =
      view === 'archive' ? 'archived' : view === 'trash' ? 'trashed' : 'active';
    let list = boards.filter((b) => b.status === targetStatus);

    if (filter !== 'all') {
      list = list.filter((b) =>
        (itemsByBoard.get(b.id) ?? []).some((i) => i.type === filter),
      );
    }

    if (query.trim()) {
      const { boards: matchedBoards, items: matchedItems } = searchAll(query, list, items);
      const boardIdsFromItems = new Set(matchedItems.map((i) => i.boardId));
      const matchedBoardIds = new Set(matchedBoards.map((b) => b.id));
      list = list.filter((b) => matchedBoardIds.has(b.id) || boardIdsFromItems.has(b.id));
    }

    return [...list].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [boards, items, itemsByBoard, view, filter, query]);

  const activeBoard = useMemo(
    () => boards.find((b) => b.id === activeBoardId) ?? null,
    [boards, activeBoardId],
  );

  async function handleDropFiles(fileList: FileList) {
    const firstActive = boards.find((b) => b.status === 'active');
    if (!firstActive) {
      actions.notify('กรุณาสร้างบอร์ดก่อนวางไฟล์', 'error');
      return;
    }

    for (const file of Array.from(fileList)) {
      const decision = uploadDecision({ type: file.type, size: file.size });
      if (decision === 'reject') {
        actions.notify(`${file.name} ใหญ่เกิน 1 MB กรุณาวางลิงก์ไฟล์แทน`, 'error');
        continue;
      }
      if (decision === 'compress') {
        try {
          const { dataUrl, size } = await compressImage(file);
          await actions.createItem({
            boardId: firstActive.id,
            type: 'image',
            title: file.name,
            thumbUrl: dataUrl,
            sizeBytes: size,
          });
        } catch {
          actions.notify(`ไม่สามารถย่อรูป ${file.name} ได้`, 'error');
        }
      } else if (decision === 'inline') {
        try {
          const dataUrl = await readFileAsDataUrl(file);
          await actions.createItem({
            boardId: firstActive.id,
            type: 'file',
            title: file.name,
            content: dataUrl,
            sizeBytes: file.size,
          });
        } catch {
          actions.notify(`ไม่สามารถอ่านไฟล์ ${file.name} ได้`, 'error');
        }
      } else {
        await actions.createItem({
          boardId: firstActive.id,
          type: 'file',
          title: file.name,
          sizeBytes: file.size,
        });
      }
    }
  }

  if (status === 'unauth') {
    return <LoginScreen onLogin={actions.login} />;
  }

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F8F3]">
        <div className="flex items-center gap-3 text-sm font-medium text-[#5D6B5A]">
          <img src="/logo.svg" alt="" className="h-8 w-8 animate-pulse rounded-lg" />
          <span>กำลังโหลดคลัง Keep...</span>
        </div>
      </div>
    );
  }

  const sectionHeading =
    view === 'archive'
      ? 'Archive'
      : view === 'trash'
        ? 'Trash'
        : view === 'boards'
          ? 'My Boards'
          : null;

  function handleExportBackup() {
    const json = actions.exportBackup();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const date = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `keep-backup-${date}.json`;
    a.click();
    URL.revokeObjectURL(url);
    actions.notify('ดาวน์โหลดไฟล์สำรองข้อมูลแล้ว', 'success');
  }

  return (
    <div className="flex min-h-screen bg-[#F7F8F3] text-[#1D261C]">
      <Sidebar
        view={view}
        filter={filter}
        counts={counts}
        isDemo={isDemoMode}
        canInstall={canInstall}
        onInstallApp={() => void install()}
        onExportBackup={handleExportBackup}
        onImportBackup={(text) => void actions.importBackup(text)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSelectView={(v) => setView(v)}
        onSelectFilter={(f) => setFilter(f)}
        onNewBoard={() => setNewBoardOpen(true)}
        onLogout={() => {
          setActiveBoardId(null);
          setSaveOpen(false);
          setNewBoardOpen(false);
          setPaletteOpen(false);
          void actions.logout();
        }}
      />

      <div className="flex min-w-0 flex-1 flex-col pb-20 lg:pb-8">
        <TopBar
          query={query}
          onQueryChange={setQuery}
          onOpenPalette={() => setPaletteOpen(true)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenQuickSave={() => openSave()}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-5 sm:px-6 lg:px-8">
          {view === 'home' && !query.trim() && filter === 'all' && (
            <Hero
              boardsCount={stats.boards}
              usedBytes={stats.usedBytes}
              completedCount={stats.completed}
              storagePct={stats.storagePct}
              onNewBoard={() => setNewBoardOpen(true)}
            />
          )}

          {(sectionHeading || filter !== 'all' || query.trim()) && (
            <div className="mt-2 mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setFilter('all');
                    setView('home');
                  }}
                  aria-label="กลับหน้าหลัก"
                  className="rounded-xl border border-[#E4E8DC] bg-white p-1.5 text-[#4F5D4D] hover:bg-[#F4F7F0] lg:hidden"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <h1 className="text-xl font-bold tracking-[-0.02em] text-[#1D261C]">
                  {sectionHeading ?? 'Filtered Boards'}
                </h1>
                {filter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setFilter('all')}
                    className="rounded-full bg-[#FCEBF0] px-2.5 py-0.5 text-xs font-semibold text-[#A33353] hover:bg-[#F3C5D3]"
                  >
                    Filter: {filter} ×
                  </button>
                )}
              </div>
              <span className="tabular-nums text-xs font-medium text-[#6E7C6B]">
                {visibleBoards.length} boards
              </span>
            </div>
          )}

          <section aria-label="บอร์ดทั้งหมด" className="mt-6">
            {visibleBoards.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#CFD9C5] bg-white/80 p-12 text-center">
                <p className="text-base font-semibold text-[#1D261C]">
                  {query.trim()
                    ? `ไม่พบบอร์ดหรือรายการที่ตรงกับ "${query}"`
                    : view === 'trash'
                      ? 'ถังขยะว่างเปล่า'
                      : view === 'archive'
                        ? 'ยังไม่มีบอร์ดใน Archive'
                        : 'ยังไม่มีบอร์ดในหมวดนี้'}
                </p>
                <p className="mt-1 text-xs text-[#6E7C6B]">
                  {query.trim()
                    ? 'ลองเปลี่ยนคำค้นหาหรือล้างตัวกรอง'
                    : 'กดปุ่ม "+ New Board" เพื่อเริ่มจัดระเบียบไอเดียของคุณ'}
                </p>
                {view === 'home' && !query.trim() && (
                  <button
                    type="button"
                    onClick={() => setNewBoardOpen(true)}
                    className="mt-4 rounded-xl bg-[#4A6B41] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3B5733]"
                  >
                    + สร้างบอร์ดแรก
                  </button>
                )}
              </div>
            ) : (
              <div className="columns-1 gap-5 sm:columns-2 xl:columns-3 2xl:columns-4">
                {visibleBoards.map((board) => (
                  <BoardCard
                    key={board.id}
                    board={board}
                    items={itemsByBoard.get(board.id) ?? []}
                    onOpen={(id) => setActiveBoardId(id)}
                    onToggleTask={(itemId) => void actions.toggleTask(itemId)}
                    onPin={(id, pinned) => void actions.updateBoard(id, { pinned })}
                    onRename={(id, title) => void actions.updateBoard(id, { title })}
                    onStatusChange={(id, nextStatus) =>
                      void actions.updateBoard(id, { status: nextStatus })
                    }
                    onDeleteForever={(id) => void actions.deleteBoard(id)}
                  />
                ))}

                {(view === 'home' || view === 'boards') && !query.trim() && (
                  <AddCard onOpenSave={openSave} onDropFiles={handleDropFiles} />
                )}
              </div>
            )}
          </section>
        </main>
      </div>

      <MobileNav
        view={view}
        searchOpen={paletteOpen}
        onSelectView={setView}
        onOpenPalette={() => setPaletteOpen(true)}
        onOpenQuickSave={() => openSave()}
      />

      {activeBoard && (
        <BoardDetail
          board={activeBoard}
          allBoards={boards}
          items={itemsByBoard.get(activeBoard.id) ?? []}
          onClose={() => setActiveBoardId(null)}
          onToggleTask={(id) => void actions.toggleTask(id)}
          onDeleteItem={(id) => void actions.deleteItem(id)}
          onQuickSave={(raw, boardId) => actions.saveQuick(raw, boardId)}
          onUpdateItem={(id, patch) => actions.updateItem(id, patch)}
        />
      )}

      <CommandPalette
        open={paletteOpen}
        boards={boards}
        items={items}
        onClose={() => setPaletteOpen(false)}
        onSelectBoard={(id) => setActiveBoardId(id)}
      />

      <SaveDialog
        open={saveOpen}
        boards={boards}
        initialText={savePrefill}
        onClose={() => setSaveOpen(false)}
        onSaveRaw={(raw, boardId) => actions.saveQuick(raw, boardId)}
        onCreateItem={(input) => actions.createItem(input)}
        onNotify={actions.notify}
      />

      <NewBoardDialog
        open={newBoardOpen}
        onClose={() => setNewBoardOpen(false)}
        onCreate={(input) => actions.createBoard(input)}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-4 bottom-20 z-50 flex items-center gap-3 rounded-2xl px-4 py-3 text-xs font-semibold shadow-xl lg:bottom-6 ${
            toast.tone === 'error'
              ? 'bg-[#C44569] text-white'
              : toast.tone === 'success'
                ? 'bg-[#2D4527] text-white'
                : 'border border-[#DDE4D4] bg-white text-[#1D261C]'
          }`}
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={actions.dismissToast}
            className="opacity-70 hover:opacity-100"
            aria-label="ปิดการแจ้งเตือน"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
