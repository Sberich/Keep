export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <img
        src="/logo.svg"
        alt="Keep logo"
        className="h-9 w-9 shrink-0 rounded-[11px] shadow-[0_4px_12px_-2px_rgba(74,107,65,0.35)]"
      />
      {!compact && (
        <span className="text-[20px] font-bold leading-none tracking-[-0.03em] text-[#1D261C]">
          Keep
        </span>
      )}
    </div>
  );
}
