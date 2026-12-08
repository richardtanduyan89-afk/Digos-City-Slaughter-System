export function TabLoadingPanel({ label }: { label?: string }) {
    return (
        <div
            className="flex min-h-[340px] flex-1 flex-col items-center justify-center gap-3 rounded-2xl border border-[#e4e7ec] bg-[#f8f9fb] p-8"
            role="status"
            aria-live="polite"
        >
            <span
                className="inline-block h-7 w-7 animate-spin rounded-full border-[3px] border-[#dbe7fa] border-t-[#0b4399]"
                aria-hidden="true"
            />
            <span className="text-xs font-semibold text-[#475467]">
                {label ? `Loading ${label}...` : 'Loading module...'}
            </span>
        </div>
    );
}
