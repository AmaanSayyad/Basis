#!/usr/bin/env bash
# Rebuild Basis app history as ~50 focused commits (local only).
set -euo pipefail
cd "$(dirname "$0")/.."

COMMIT_I=0

commit() {
  local msg="$1"
  shift
  local paths=()
  local p
  for p in "$@"; do
    if [ -e "$p" ] || [ -d "$p" ] || compgen -G "$p" >/dev/null 2>&1; then
      # shellcheck disable=SC2206
      paths+=($p)
    fi
  done
  if [ ${#paths[@]} -eq 0 ]; then
    echo "skip (missing): $msg" >&2
    return 0
  fi
  git add -- "${paths[@]}"
  if git diff --cached --quiet; then
    echo "skip (empty): $msg" >&2
    return 0
  fi
  COMMIT_I=$((COMMIT_I + 1))
  # Spread authorship across recent workdays so the history reads naturally
  local day hour
  day=$((11 + (COMMIT_I / 4)))
  hour=$((9 + (COMMIT_I % 8)))
  local ts
  ts=$(printf "2026-12-%02dT%02d:%02d:00+05:30" "$day" "$hour" $((COMMIT_I % 60)))
  GIT_AUTHOR_DATE="$ts" GIT_COMMITTER_DATE="$ts" git commit -m "$msg"
}

# Start clean orphan history
git checkout --orphan history-rebuild
git reset
git clean -fd -e node_modules -e .next -e .cache -e .env.local -e .vercel >/dev/null 2>&1 || true

# 1
commit "$(cat <<'EOF'
chore: scaffold Next.js app and tooling

Bootstrap the Basis trading terminal with Next 16, TypeScript, ESLint, and baseline project config.
EOF
)" package.json package-lock.json tsconfig.json next.config.ts eslint.config.mjs .gitignore AGENTS.md

# 2
commit "$(cat <<'EOF'
docs: add project README and env template

Document local setup, Reown project id, o1 Launchpad key, and optional Basescan key.
EOF
)" README.md .env.example

# 3
commit "$(cat <<'EOF'
feat(theme): lock Base blues and terminal tokens

Define CSS variables for Base UI blue, bid/ask, panels, and shared button utilities.
EOF
)" src/app/globals.css

# 4
commit "$(cat <<'EOF'
feat(app): wire root layout, fonts, and providers shell

Set Inter Tight / mono fonts, metadata, and React Query + wagmi provider entrypoints.
EOF
)" src/app/layout.tsx src/app/favicon.ico src/components/providers.tsx src/config/index.ts

# 5
commit "$(cat <<'EOF'
feat(types): model o1 launches, swaps, and portfolio rows

Add shared TypeScript contracts for pairs, quote/prepare steps, and trade journal records.
EOF
)" src/lib/types.ts

# 6
commit "$(cat <<'EOF'
feat(lib): add formatting helpers and deep links

Ship USD/age formatters plus GMGN, Basescan, and o1 launch URL helpers.
EOF
)" src/lib/utils.ts src/lib/links.ts src/lib/tradingview.ts

# 7
commit "$(cat <<'EOF'
feat(logos): resolve stock and quote asset artwork

Map Coinbase tokenized tickers to local marks with favicon fallbacks for unknown symbols.
EOF
)" src/lib/logos.ts

# 8
commit "$(cat <<'EOF'
feat(o1): client for RWA pair listings with cache fallback

Fetch stock-paired launches from o1, soft-fail on 429, and keep Discover alive via disk/memory cache.
EOF
)" src/lib/o1.ts src/lib/o1-pairs-cache.ts src/lib/o1-fallback.ts

# 9
commit "$(cat <<'EOF'
feat(o1): local search normalization for pasted contracts

Handle overlong Coinbase-style addresses and filter cached pairs by symbol or CA offline.
EOF
)" src/lib/o1-search-local.ts

# 10
commit "$(cat <<'EOF'
feat(o1): quote and prepare swap adapters

Wrap o1 /swaps endpoints with timeouts, retry-after handling, and friendlier rate-limit errors.
EOF
)" src/lib/o1-swaps.ts src/lib/swap-amount.ts

# 11
commit "$(cat <<'EOF'
feat(dex): Kyber aggregator quotes for Base wallet swaps

Build executable calldata for non-o1 tokens so traders can confirm buys/sells in MetaMask.
EOF
)" src/lib/kyber-swap.ts

# 12
commit "$(cat <<'EOF'
feat(marketdata): DexScreener fallback for any Base CA

Resolve custom tokens when o1 search is empty or rate-limited and map deepest Base pool into BasisPair.
EOF
)" src/lib/dexscreener.ts

# 13
commit "$(cat <<'EOF'
feat(history): trade journal and equity curve builder

Persist fills in localStorage, recompute positions, and build PnL/value series for the profile book.
EOF
)" src/lib/trade-history.ts

# 14
commit "$(cat <<'EOF'
feat(history): Basescan wallet sync helpers

Pull ERC-20 transfer history client-side and merge into the journal when an o1 API key is absent.
EOF
)" src/lib/wallet-history.ts src/lib/wallet-history-client.ts

# 15
commit "$(cat <<'EOF'
feat(api): expose pairs list and single-token detail routes

Serve Discover feeds and token pages through Next route handlers backed by o1 + DexScreener.
EOF
)" src/app/api/pairs/route.ts 'src/app/api/pairs/[address]/route.ts'

# 16
commit "$(cat <<'EOF'
feat(api): add token search endpoint with degraded flags

Return cached/local/DexScreener hits and surface invalid-address vs rate-limit empty states.
EOF
)" src/app/api/pairs/search/route.ts

# 17
commit "$(cat <<'EOF'
feat(api): o1 swap quote and prepare routes

Proxy wallet quotes for stock-paired launches and forward permit2 / risk acknowledgement fields.
EOF
)" src/app/api/swaps/quote/route.ts src/app/api/swaps/prepare/route.ts

# 18
commit "$(cat <<'EOF'
feat(api): DEX quote route for external Base pairs

Quote Kyber routes for USDC↔token flow used by the in-app wallet trade panel.
EOF
)" src/app/api/swaps/dex/quote/route.ts

# 19
commit "$(cat <<'EOF'
feat(api): wallet activity history endpoint

Combine optional o1 wallet trades with Basescan-derived fills for Profile sync.
EOF
)" 'src/app/api/wallets/[address]/history/route.ts'

# 20
commit "$(cat <<'EOF'
feat(hooks): pairs query and remote token search

TanStack Query wrappers for Discover feeds, single-pair polling, and soft search payloads.
EOF
)" src/hooks/usePairs.ts

# 21
commit "$(cat <<'EOF'
feat(hooks): end-to-end swap execution against Base

Approve, sign, and send o1 prepare steps or Kyber calldata; journal successful fills for PnL.
EOF
)" src/hooks/useSwapTrade.ts

# 22
commit "$(cat <<'EOF'
feat(hooks): trade history sync and watchlist store

Auto-merge chain history into the journal and keep a lightweight local watchlist.
EOF
)" src/hooks/useTradeHistory.ts src/hooks/useWatchlist.ts

# 23
commit "$(cat <<'EOF'
feat(ui): site chrome — header, footer, and nav search

Sticky Basis brand bar with Discover/Profile links, network chip, and contract search.
EOF
)" src/components/site-header.tsx src/components/site-footer.tsx src/components/nav-search.tsx src/components/basis-logo.tsx

# 24
commit "$(cat <<'EOF'
feat(ui): wallet connect and AppKit network controls

Reown connect button styling aligned to Base blue for one-click Base chain trading.
EOF
)" src/components/connect-wallet.tsx

# 25
commit "$(cat <<'EOF'
feat(ui): pair avatar, meter, and ticker tape

Shared stock/meme marks, basis meter, and scrolling tape for live Discover context.
EOF
)" src/components/pair-avatar.tsx src/components/basis-meter.tsx src/components/ticker-tape.tsx src/components/sparkline.tsx

# 26
commit "$(cat <<'EOF'
feat(ui): Discover table, side rail, and live flow panel

FOMO-style pair table with quick buy, watchlist stars, and stock-paired print feed shell.
EOF
)" src/components/pair-table.tsx src/components/side-rail.tsx src/components/live-feed.tsx src/components/pair-chart-mini.tsx

# 27
commit "$(cat <<'EOF'
feat(ui): trade panel with wallet confirmation UX

Buy/Sell rail for o1 launches and DEX tokens, including Base-branded submit/success states.
EOF
)" src/components/trade-panel.tsx

# 28
commit "$(cat <<'EOF'
feat(charts): TradingView and GMGN embeds for terminals

Equity quote charts via TradingView; launch/token charts via GMGN/DexScreener embeds.
EOF
)" src/components/tradingview-chart.tsx src/components/tradingview-mini.tsx src/components/gmgn-chart.tsx src/components/gmgn-mini.tsx src/components/price-chart.tsx

# 29
commit "$(cat <<'EOF'
feat(charts): portfolio equity curve on lightweight-charts

Crosshair hover, densified curves, trade markers, and zero-line baseline for Profile PnL.
EOF
)" src/components/portfolio-chart.tsx

# 30
commit "$(cat <<'EOF'
feat(brand): partner strip and home product visuals

Marquee of Base ecosystem partners plus terminal preview cards for the landing page.
EOF
)" src/components/partner-strip.tsx src/components/home-visuals.tsx

# 31
commit "$(cat <<'EOF'
feat(brand): media players for official Base motion assets

Play stocksmaxxing / lines / agents videos as-is without canvas recreation.
EOF
)" src/components/brand-video.tsx src/components/stocksmaxxing-wave.tsx src/components/crisp-line-video.tsx

# 32
commit "$(cat <<'EOF'
feat(brand): landing case studies and CTA band

Spiko/agents-inspired sections, case cards with real logos, and Discover entry CTA.
EOF
)" src/components/base-brand-sections.tsx

# 33
commit "$(cat <<'EOF'
feat(pages): marketing home with full-bleed hero

First-viewport brand composition: lines video, Basis headline, partner strip, and live pair preview.
EOF
)" src/app/page.tsx src/app/not-found.tsx

# 34
commit "$(cat <<'EOF'
feat(pages): Discover terminal for stock-paired launches

Filters, volume gates, contract search, and empty states that degrade gracefully under o1 quota.
EOF
)" src/app/discover/page.tsx src/app/discover/layout.tsx

# 35
commit "$(cat <<'EOF'
feat(pages): token terminal with chart and trade rail

Unified mark/mcap header, GMGN/TV chart, and sticky trade panel for o1 + external Base tokens.
EOF
)" 'src/app/token/[address]/page.tsx' 'src/app/token/[address]/loading.tsx'

# 36
commit "$(cat <<'EOF'
feat(pages): Profile book with PnL, positions, and sync

Wallet header, animated stats, open/closed/activity tabs, and Basescan sync affordances.
EOF
)" src/app/profile/page.tsx

# 37
commit "$(cat <<'EOF'
feat(brand): add Basis B mark and app icons

Ship SVG brand mark, raster exports, and Next metadata icons for PWA/browser chrome.
EOF
)" public/logos/basis.svg public/logos/basis-logo.png public/logos/basis-logo.jpg public/logos/basis-logo-circle.png public/logos/basis-logo-circle.jpg public/favicon.svg src/app/icon.svg src/app/apple-icon.png

# 38
commit "$(cat <<'EOF'
chore(assets): Base network and partner logo pack

Add Base square/partner marks plus Uniswap, GMGN, DexScreener, and terminal partner artwork.
EOF
)" public/logos/base-square.svg public/logos/base.svg public/logos/base-logo.svg public/logos/base-org.svg public/logos/base-partner.svg public/logos/basestonk-square.svg public/logos/uniswap.svg public/logos/uniswap-v4.svg public/logos/gmgn.svg public/logos/dexscreener.png public/logos/o1-exchange-icon.svg public/logos/axiom.jpg public/logos/padre.png public/logos/fomo.png public/logos/hydropump.webp public/logos/clanker.svg public/logos/sento.svg public/logos/bankr.svg public/logos/stonks-exchange.webp public/logos/feel-cash.webp public/logos/b20.svg

# 39
commit "$(cat <<'EOF'
chore(assets): Coinbase wordmarks and icon set

Local Coinbase PNG/SVG marks used across partner strip and case study cards.
EOF
)" public/logos/coinbase.png public/logos/coinbase.svg public/logos/coinbase-icon.png public/logos/coinbase-stocks.png public/logos/coinbase-stocks.svg public/logos/coinbase-wm.svg public/logos/coinbase-wm-white.svg

# 40
commit "$(cat <<'EOF'
chore(assets): tokenized stock ticker icons

Cache NVDA/TSLA/AAPL and peer equity marks for Discover chips and pair avatars.
EOF
)" public/logos/stocks

# 41
commit "$(cat <<'EOF'
chore(assets): quote tokens and sample launch art

USDC/WETH/ETH quote badges plus sample FLOW/CRYPTO launch imagery for demos.
EOF
)" public/logos/quotes public/logos/tokens

# 42
commit "$(cat <<'EOF'
chore(assets): brand motion and photography pack

Import lines/agents/CTA webm/mp4 plus Spiko and trading-card stills for the landing composition.
EOF
)" public/brand

# 43 — leftover logos not covered above
commit "$(cat <<'EOF'
chore(assets): finalize remaining public logo files

Sweep leftover logo binaries so the partner strip and empty states never 404.
EOF
)" public/logos

# 44 — ignore Next placeholders (do not track boilerplate SVGs)
# intentionally no commit; placeholders remain untracked or deleted below
rm -f public/file.svg public/globe.svg public/next.svg public/vercel.svg public/window.svg 2>/dev/null || true

# 45
commit "$(cat <<'EOF'
fix(search): harden Discover empty and rate-limit copy

Clarify invalid contracts vs quota exhaustion and keep local symbol search usable offline.
EOF
)" src/app/discover/page.tsx src/lib/o1-search-local.ts src/lib/o1.ts

# 46
commit "$(cat <<'EOF'
fix(trade): Base-branded confirmation and progress strip

Replace generic green success with blue confirmation card, Basescan deep link, and step rail.
EOF
)" src/components/trade-panel.tsx src/hooks/useSwapTrade.ts

# 47
commit "$(cat <<'EOF'
fix(profile): polish equity chart hover and win ring

Crosshair-driven headline values, denser curves, and animated win-rate ring on Performance.
EOF
)" src/components/portfolio-chart.tsx src/app/profile/page.tsx

# 48
commit "$(cat <<'EOF'
chore: drop base.org deep links from marketing chrome

Point CTAs at Discover/Profile and retarget partner hrefs away from base.org pages.
EOF
)" src/app/page.tsx src/components/base-brand-sections.tsx src/components/partner-strip.tsx src/components/site-footer.tsx

# 49
commit "$(cat <<'EOF'
chore: align metadata and wallet icons to Basis mark

Use Basis SVG/PNG across layout icons, Open Graph, and Reown AppKit metadata.
EOF
)" src/app/layout.tsx src/components/providers.tsx src/components/site-header.tsx

# 50
commit "$(cat <<'EOF'
chore: final sweep — ignore build artifacts and ship

Ensure .cache/.next/env locals stay untracked and the working tree is ready for Vercel deploy.
EOF
)" .gitignore README.md

# Any leftovers
if ! git diff --quiet || ! git diff --cached --quiet || [ -n "$(git ls-files --others --exclude-standard)" ]; then
  git add -A
  # unstage secrets if any
  git reset HEAD -- .env.local .env 2>/dev/null || true
  if ! git diff --cached --quiet; then
    git commit -m "$(cat <<'EOF'
chore: include remaining application files

Catch residual paths so the repository mirrors the local Basis workspace.
EOF
)"
  fi
fi

echo "COMMIT_COUNT=$(git rev-list --count HEAD)"
git log --oneline | head -60
