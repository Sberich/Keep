export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <img
        src="/logo.svg"
        alt="Keep logo"
        className="h-9 w-9 shrink-0 rounded-[11px] shadow-[0_4px_12px_-2px_rgba(124,58,237,0.35)]"
      />
      {!compact && (
        <div className="min-w-0">
          <div className="text-[19px] font-bold leading-none tracking-[-0.03em] text-[#1E1B2E]">
            Keep
          </div>
          <div className="mt-1 text-[11px] font-medium text-[#7C7594]">
            Save it. Keep it. Find it.
          </div>
        </div>
      )}
    </div>
  );
}
