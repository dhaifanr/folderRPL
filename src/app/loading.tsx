// Skeleton global: tampil seketika saat berpindah halaman selagi data server dimuat.
export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="flex min-h-screen w-full flex-col bg-[var(--bg-brand-lembut)]"
    >
      <span className="sr-only">Memuat halaman…</span>

      <div className="h-[64px] w-full border-b border-[var(--garis-default)] bg-[var(--bg-permukaan)]">
        <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between px-6 lg:px-[80px]">
          <div className="h-[24px] w-[180px] animate-pulse rounded-md bg-[var(--bg-lembut)]" />
          <div className="h-[40px] w-[160px] animate-pulse rounded-[10px] bg-[var(--bg-lembut)]" />
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[24px] px-6 pb-[48px] pt-[32px] lg:px-[80px]">
        <div className="h-[40px] w-[320px] max-w-full animate-pulse rounded-md bg-white/80" />
        <div className="h-[20px] w-[520px] max-w-full animate-pulse rounded-md bg-white/80" />
        <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-[96px] animate-pulse rounded-[12px] bg-white/80" />
          ))}
        </div>
        <div className="h-[420px] w-full animate-pulse rounded-[12px] bg-white/80" />
      </div>
    </div>
  );
}
