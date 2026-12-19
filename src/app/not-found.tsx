import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black px-6 text-center">
      <Image
        src="/logos/basis.svg"
        alt="Basis"
        width={48}
        height={48}
        className="mb-5 h-12 w-12 rounded-[12px] shadow-[0_0_28px_rgba(0,82,255,0.4)]"
        unoptimized
        priority
      />
      <p className="mono text-xs uppercase tracking-[0.2em] text-[var(--base-cerulean)]">
        404
      </p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight">pair not found</h1>
      <p className="mt-2 max-w-md text-sm text-[var(--fog)]">
        That route isn’t on the desk. Head back to discover and pick a live stock pair
        on Base.
      </p>
      <Link href="/discover" className="btn-signal mt-8 text-sm">
        Back to discover
      </Link>
    </div>
  );
}
