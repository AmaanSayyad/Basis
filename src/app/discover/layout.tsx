import { Suspense } from "react";

export default function DiscoverLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <Suspense fallback={<DiscoverFallback />}>{children}</Suspense>;
}

function DiscoverFallback() {
  return (
    <div className="grid-glow min-h-screen p-6">
      <div className="panel mx-auto max-w-[1600px] space-y-3 rounded-2xl p-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-14 animate-pulse rounded-xl bg-white/5" />
        ))}
      </div>
    </div>
  );
}
