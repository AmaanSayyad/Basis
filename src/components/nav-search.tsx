"use client";

import { FormEvent, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { isSolanaAddress } from "@/lib/chain-mode";
import { useChainMode } from "@/hooks/useChainMode";

const EVM_ADDR_RE = /^0x[a-fA-F0-9]{40}$/;

export function NavSearch({ className }: { className?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isSolana } = useChainMode();
  const [value, setValue] = useState("");

  useEffect(() => {
    if (pathname.startsWith("/discover")) {
      setValue(searchParams.get("q") ?? "");
    }
  }, [pathname, searchParams]);

  function submit(e?: FormEvent) {
    e?.preventDefault();
    const q = value.trim();
    if (!q) {
      router.push("/discover");
      return;
    }
    if (EVM_ADDR_RE.test(q) || isSolanaAddress(q)) {
      router.push(`/token/${q}`);
      return;
    }
    router.push(`/discover?q=${encodeURIComponent(q)}`);
  }

  return (
    <form
      data-guide="search"
      onSubmit={submit}
      className={cn("relative min-w-0 flex-1", className)}
      role="search"
    >
      <Search
        size={15}
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--steel)]"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={
          isSolana
            ? "Search mint or symbol on Solana"
            : "Search any token or 0x contract"
        }
        aria-label="Search pairs"
        className="w-full rounded-full border border-[var(--line)] bg-[var(--gray-0)] py-2 pr-3 pl-9 text-sm text-white outline-none placeholder:text-[var(--steel)] transition focus:border-[var(--base-blue-ui)] focus:bg-black"
      />
    </form>
  );
}
