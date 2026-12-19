export default function Loading() {
  return (
    <div className="grid-glow min-h-screen p-6">
      <div className="mx-auto max-w-[1400px] space-y-4">
        <div className="h-4 w-40 animate-pulse rounded bg-white/5" />
        <div className="panel h-40 animate-pulse rounded-2xl" />
        <div className="panel h-80 animate-pulse rounded-2xl" />
      </div>
    </div>
  );
}
