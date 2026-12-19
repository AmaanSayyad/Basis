# Basis

**Stock-pair trading terminal on Base.**

Discover, chart, and trade stock-paired launches (and any Base token) from one desk — FOMO-style flow with a basis meter, after-hours awareness, and wallet-native swaps.

> Live: [basisbrown.xyz](https://basisbrown.xyz) · Repo: [AmaanSayyad/Basis](https://github.com/AmaanSayyad/Basis) · X: [@Basisbrown](https://x.com/Basisbrown) · TG: [t.me/basisbrown](https://t.me/basisbrown)

**Token `$BASISSOL` (Solana / pump.fun)**  
CA: `GfYDs6xN3fMZLQywcJsptxkGHiGeoRXVxQXibM3wpump`  
Pair: `3gDS9kAssm68DDU3Hv5vy2Eo9V24d8rJay7YhQu2Hr8W`  
Live: [pump.fun/coin/GfYDs6xN3fMZLQywcJsptxkGHiGeoRXVxQXibM3wpump](https://pump.fun/coin/GfYDs6xN3fMZLQywcJsptxkGHiGeoRXVxQXibM3wpump) · [DexScreener](https://dexscreener.com/solana/3gDS9kAssm68DDU3Hv5vy2Eo9V24d8rJay7YhQu2Hr8W) · [Solscan](https://solscan.io/token/GfYDs6xN3fMZLQywcJsptxkGHiGeoRXVxQXibM3wpump)

**Docs:** [Litepaper](./docs/litepaper.md) · [Architecture](./docs/architecture.md) (Mermaid diagrams) · [Pitch deck](./docs/pitch-deck.html) (open HTML in a browser; ←/→ to present)

---

## 1. What this is and who it's for

**Basis** is a Base-native trading terminal for **stock-paired markets** — meme/launch tokens quoted against Coinbase tokenized equities (NVDA, TSLA, AAPL, …), plus a path to trade **any Base contract** through DEX aggregation when it isn’t a stock-paired launch.

It’s built for:

- Onchain traders who live in terminals (FOMO / Axiom / Padre energy)
- People trading **basis** (premium/discount vs the cash equity / quote stock)
- Builders and power users who want Discover → chart → wallet confirm in one product

Not financial advice. Coinbase tokenized stocks and stock-paired markets are for **eligible non-U.S. users** only.

---

## 2. Story & inspiration

Crypto got great memecoin terminals. Equities got tokenized on Base. The missing piece is a desk that treats **“token / stock”** as a first-class pair — not a generic swap UI bolted onto a launchpad.

Inspiration:

- **FOMO / Axiom / Padre** — speed, tape, discover density
- **Base brand & Stocks Maxxing** — always-on equities culture on Base
- **Stock-pair RWA market** — launches quoted in tokenized stocks
- Classic **basis trading** — trade rich vs cheap relative to the reference asset

Basis is that desk: stock chips, basis meter, after-hours risk, profile PnL, and confirm-in-wallet execution.

---

## 3. Problem

| Pain | Reality today |
|------|----------------|
| Stock-paired launches are hard to scan | Data lives on launchpads; UX is launchpad-centric, not terminal-centric |
| “Basis” is invisible | Traders can’t see premium/discount vs the quote stock at a glance |
| After-hours risk is ignored | Tokenized stocks trade 24/7; cash markets don’t |
| Custom Base tokens need a different app | Leave the product for DexScreener / another aggregator |
| Wallet history is fragmented | Fills don’t show up as a coherent book without API keys / journals |

---

## 4. Solution

One Base terminal that:

1. **Lists** live stock-paired launches (trending / new / watchlist)
2. **Scores** each pair with a **basis meter** and after-hours context
3. **Opens** a token desk (chart + trade rail)
4. **Swaps** via the stock-pair rail for launches, or via **Kyber** (wallet confirm) for external Base tokens resolved through DexScreener
5. **Tracks** portfolio PnL, open positions, and activity (local journal + Basescan sync)

---

## 5. How it works

```text
Discover / search
       │
       ├─ stock-pair RWA / search API  ──► stock-paired BasisPair rows
       │
       └─ DexScreener fallback ──► any Base CA → deepest pool
                │
                ▼
        Token desk (/token/[address])
                │
       ┌────────┴────────┐
       │                 │
  stock-paired launch          external token
  quote → prepare    Kyber quote → approve → send
  → wallet txs       → wallet txs
       │                 │
       └────────┬────────┘
                ▼
        Trade journal + Profile equity curve
```

- **Wallet:** Reown AppKit + wagmi/viem on Base (`8453`)
- **Charts:** TradingView for equities where available; GMGN/DexScreener embeds for launches
- **Degraded mode:** when the pairs API is rate-limited, cached pairs + DexScreener keep Discover usable

### Sequence: Discover & search

```mermaid
sequenceDiagram
  autonumber
  actor Trader
  participant UI as Basis UI<br/>/discover
  participant API as Next.js API<br/>/api/pairs*
  participant Launch as Stock-pair launch API
  participant DS as DexScreener

  Trader->>UI: Open Discover / paste CA / search
  UI->>API: GET /api/pairs or /api/pairs/search
  API->>Launch: List / search RWA launches

  alt stock-pair OK
    Launch-->>API: Stock-paired launches
    API-->>UI: BasisPair[] (+ basis meter inputs)
  else stock-pair 429 / unavailable
    API->>API: Serve short-lived cache
    opt No local hit / external CA
      API->>DS: Resolve Base token / deepest pool
      DS-->>API: Token + pair meta
    end
    API-->>UI: Cached / DexScreener rows (degraded)
  end

  UI-->>Trader: Feed, filters, watchlist, open token desk
```

### Sequence: Trade stock-paired launch

```mermaid
sequenceDiagram
  autonumber
  actor Trader
  participant UI as Trade panel
  participant API as Next.js API
  participant Launch as stock-pair swaps
  participant Wallet as Wallet<br/>wagmi / Reown
  participant Base as Base chain

  Trader->>UI: Set side + size → Confirm
  UI->>API: POST /api/swaps/quote
  API->>Launch: Quote
  Launch-->>API: Quote (steps / amounts)
  API-->>UI: SwapQuote

  UI->>API: POST /api/swaps/prepare
  API->>Launch: Prepare txs
  Launch-->>API: Unsigned steps
  API-->>UI: Prepared calls

  loop Each step (approve / swap / permit)
    UI->>Wallet: Request signature / send tx
    Wallet->>Base: Submit
    Base-->>Wallet: Receipt
    Wallet-->>UI: Confirmed
  end

  UI->>UI: recordTrade (local journal)
  UI-->>Trader: Success → Profile equity curve
```

### Sequence: Trade external Base token (Kyber)

```mermaid
sequenceDiagram
  autonumber
  actor Trader
  participant UI as Trade panel
  participant API as Next.js API<br/>/api/swaps/dex/quote
  participant Kyber as KyberSwap Aggregator
  participant Wallet as Wallet<br/>wagmi / Reown
  participant Token as ERC-20
  participant Router as Kyber Router<br/>Base

  Trader->>UI: Trade DexScreener / external pair
  UI->>API: POST dex quote (tokenIn/Out, amount)
  API->>Kyber: GET /routes → /route/build
  Kyber-->>API: Calldata + amountOut + router
  API-->>UI: DexSwapQuote

  opt Allowance too low
    UI->>Wallet: approve(spender=router)
    Wallet->>Token: approve
    Token-->>Wallet: Receipt
  end

  UI->>Wallet: sendTransaction(router calldata)
  Wallet->>Router: Swap
  Router-->>Wallet: Receipt
  Wallet-->>UI: Tx hash

  UI->>UI: recordTrade (local journal)
  UI-->>Trader: Success
```

### Sequence: Profile history sync

```mermaid
sequenceDiagram
  autonumber
  actor Trader
  participant UI as /profile
  participant Journal as localStorage journal
  participant API as /api/wallets/[address]/history
  participant Scan as Basescan API

  Trader->>UI: Connect wallet → open Profile
  UI->>Journal: Load open / closed / activity
  Journal-->>UI: Local fills + equity points

  Trader->>UI: Sync trades
  UI->>API: GET history(address)
  API->>Scan: Token transfers / txs
  Scan-->>API: Transfer rows
  API-->>UI: Normalized activity
  UI->>Journal: Merge + dedupe
  UI-->>Trader: Updated book + portfolio chart
```

---

## 6. Target users

1. **Stock-pair degen / basis trader** — scans NVDA/TSLA-quoted launches all day  
2. **Base power user** — wants one place for launch + random CA pastes  
3. **Non-U.S. eligible trader** — already in Coinbase tokenized equities / stock-pair markets  
4. **Terminal maximalist** — watchlist, tape, quick buy, profile book  

---

## 7. Features

- **Discover** — trending / new / watchlist, stock filters, min volume, contract search  
- **Basis meter** — rich vs cheap vs quote stock context  
- **After-hours awareness** — session risk callouts when US cash market is closed  
- **Token desk** — mark, mcap, liq, vol, chart, sticky trade panel  
- **Wallet swaps** — stock-pair path for launches; Kyber + approve/confirm for external Base tokens  
- **Profile** — portfolio value, realized/unrealized PnL, equity curve, open/closed/activity  
- **Sync trades** — Basescan-assisted history when launch wallet APIs aren’t keyed  
- **Brand chrome** — Basis **B** mark, Base blues, partner strip  

---

## 8. Addresses & revenue

### Addresses (Base mainnet)

| Asset / role | Address | Notes |
|--------------|---------|--------|
| Base chain id | `8453` | C-chain EVM |
| USDC (common DEX quote) | `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` | Used for many external pairs |
| stock-paired launches / quote stocks | Per-token from pairs API | Stock quote CAs are Coinbase tokenized equities (e.g. NVDA-style `0xb200…`) |
| Kyber MetaAggregationRouterV2 | `0x6131B5fae19EA4f9D964eAc0408E4408b66337b5` | DEX swap executor on Base |

Token contract addresses for individual launches are dynamic — paste any `0x` CA into Discover.

### Revenue (current & planned)

| Stream | Status | Notes |
|--------|--------|--------|
| **1% protocol fee → Basis Treasury** | Model / enabling | 100 bps on notional; `NEXT_PUBLIC_TREASURY_ADDRESS` |
| Referral / partner links | Planned | launch / terminal partners |
| Terminal SaaS (pro alerts, API) | Planned | May discount the 1% for pro tiers |
| Token / flywheel | Token live (`$BASISSOL`) | See §§25–26. Flywheel terms unpublished. |

---

## 9. Sponsor & partner integrations

| Partner | Role |
|---------|------|
| **Base** | Settlement network |
| **Stock-pair launch venue** | Stock-paired launch index + swap quote/prepare |
| **Coinbase** | Tokenized equity quote assets |
| **Uniswap v4** | Underlying pool venue for many launches |
| **DexScreener** | Fallback token discovery + charts |
| **KyberSwap** | Aggregated Base DEX execution for external tokens |
| **Reown (AppKit)** | Wallet connect / network UX |
| **GMGN** | Token chart embeds |
| **Basescan** | Explorer + transfer history sync |

---

## 10. Tech stack

| Layer | Choice |
|-------|--------|
| App | Next.js 16 (App Router), React 19, TypeScript |
| Style | Tailwind CSS v4, Framer Motion |
| Wallet | Reown AppKit, wagmi 2, viem |
| Data | Stock-pair launch API, DexScreener API, Basescan API |
| Swaps | stock-pair `/swaps/*`, Kyber aggregator `/routes` + `/route/build` |
| Charts | lightweight-charts, TradingView embed, GMGN/DexScreener embed |
| Deploy | Vercel |

---

## 11. Architecture

Full Mermaid set (context, components, sequences, rails, basis meter, deploy, trust): **[docs/architecture.md](./docs/architecture.md)**.

```text
src/
  app/                 # Routes: /, /discover, /token/[address], /profile + API
  components/          # Terminal UI, charts, trade panel, brand
  hooks/               # usePairs, useSwapTrade, useTradeHistory, useWatchlist
  lib/                 # pairs, DexScreener, Kyber, journal, logos, types
  config/              # wagmi / AppKit adapter
public/
  logos/               # Basis mark, stocks, partners
  brand/               # Motion / still brand assets
```

**API surface (App Router):**

| Route | Purpose |
|-------|---------|
| `GET /api/pairs` | stock-pair RWA list (+ cache / fallback) |
| `GET /api/pairs/search` | stock-pair search + local/DexScreener fallback |
| `GET /api/pairs/[address]` | Single pair / token resolve |
| `POST /api/swaps/quote` | stock-pair quote |
| `POST /api/swaps/prepare` | stock-pair prepare |
| `POST /api/swaps/dex/quote` | Kyber executable quote |
| `GET /api/wallets/[address]/history` | Wallet fills sync |

### Sequence: end-to-end request path

```mermaid
sequenceDiagram
  autonumber
  actor Trader
  participant Edge as Vercel / Next.js
  participant Hooks as Client hooks<br/>usePairs / useSwapTrade
  participant Lib as lib/*<br/>pairs · dexscreener · kyber
  participant Ext as External APIs
  participant Chain as Base 8453

  Trader->>Edge: Browse /discover /token /profile
  Edge->>Hooks: Hydrate client UI
  Hooks->>Edge: Call App Router APIs
  Edge->>Lib: Server-side fetch / build
  Lib->>Ext: DexScreener · Kyber · Basescan
  Ext-->>Lib: JSON quotes / pairs / history
  Lib-->>Edge: Normalized DTOs
  Edge-->>Hooks: API responses
  Hooks->>Chain: Wallet confirm (when trading)
  Chain-->>Hooks: Receipts
  Hooks-->>Trader: Desk + journal updates
```

---

## 12. Competitors

| Product | Overlap | Gap Basis fills |
|---------|---------|-----------------|
| Launchpad UI | Source of stock-paired markets | Terminal UX, basis meter, after-hours, profile book |
| FOMO / Axiom / Padre | Terminal density | Stock-pair / basis-native framing on Base |
| DexScreener | Any-token discovery | In-app wallet trade + stock-pair context |
| GMGN | Charts / flow | Full Discover → trade → PnL loop |
| Generic aggregators | Swaps | Stock chips, basis, launch meta |

---

## 13. Go to market

1. **Base-native distribution** — traders already on stock-paired launches  
2. **Terminal crowd** — FOMO/Axiom users who want a Base equity-pair desk  
3. **Content** — basis trades, after-hours gaps, NVDA/TSLA pair tapes  
4. **Partner surface** — logo strip + deep links (DexScreener, GMGN)  
5. **Ship on Vercel** — fast iteration, preview URLs for community  

---

## 14. Business model

**Primary take: 1% → Basis Treasury.** Every swap routed through Basis carries a **100 bps (1%)** protocol fee on notional. That 1% is sent on Base to the **Basis Treasury** (Safe / multisig via `NEXT_PUBLIC_TREASURY_ADDRESS`). The remaining **99%** hits the stock-pair or Kyber execution path. Venue / LP fees are unchanged and separate.

```mermaid
flowchart LR
  N[Trade notional 100%] --> Split{Protocol split}
  Split -->|99%| Exec[stock-pair / Kyber swap]
  Split -->|1%| Treas[Basis Treasury Base]
  Treas --> Ops[Ops · APIs · data]
  Treas --> Grow[Incentives · runway]
```

| Parameter | Value |
|-----------|--------|
| Fee | 1% (100 bps) |
| Recipient | Basis Treasury on Base |
| Code | `BASIS_PROTOCOL_FEE_BPS`, `src/lib/fees.ts` |

**Also planned:** partner referrals, pro SaaS (alerts / API) with possible fee discounts. `$BASISSOL` is live; flywheel rebate terms are unpublished (§25).

---

## 15. Roadmap

| Phase | Focus |
|-------|--------|
| **Now** | Discover, token desk, stock-pair + Kyber swaps, profile PnL, Vercel deploy |
| **Next** | Wire 1% fee → Treasury on both rails, alerts, after-hours models, referrals |
| **Later** | Pro tier, mobile polish, public API, indexed analytics |
| **Post token** | `$BASISSOL` live. Flywheel terms unpublished (§§25–26) |

---

## 16. Team

Built by **Amaan Sayyad** ([@AmaanSayyad](https://github.com/AmaanSayyad)) — Base / onchain product engineering.

Open to collaborators on terminal UX, market data, and risk tooling.

---

## 17. Run locally

**Requirements:** Node 20+, npm, a Base wallet (for trading).

```bash
git clone https://github.com/AmaanSayyad/Basis.git
cd Basis
npm install --legacy-peer-deps
cp .env.example .env.local
# edit .env.local — at minimum NEXT_PUBLIC_PROJECT_ID from https://dashboard.reown.com
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment

| Variable | Required | Purpose |
|----------|----------|---------|
| `NEXT_PUBLIC_PROJECT_ID` | Yes (wallet UI) | Reown AppKit project id |
| `O1_API_KEY` | Recommended | Higher pairs API rate limits for lists/quotes |
| `BASESCAN_API_KEY` | Optional | Higher wallet history limits |
| `NEXT_PUBLIC_TREASURY_ADDRESS` | For 1% fee | Basis Treasury (Safe) on Base |
| `NEXT_PUBLIC_POSTHOG_KEY` | Analytics | PostHog project API key |
| `NEXT_PUBLIC_POSTHOG_HOST` | Optional | Default `https://us.i.posthog.com` |
| `NEXT_PUBLIC_DUNE_DASHBOARD_URL` | Analytics | Public Dune dashboard → `/analytics` embed |
| `DUNE_API_KEY` | Optional | Server-side Dune SQL API |

**Analytics:** Vercel Web Analytics + Speed Insights ship in the root layout (`@vercel/analytics`, `@vercel/speed-insights`). Enable **Analytics** and **Speed Insights** on the Vercel project. PostHog pageviews + `trade_success` / `trade_fail` events. Dune embed at [`/analytics`](https://basisbrown.xyz/analytics).

---

## 18. Verify / tests

```bash
npm run lint
npm run build
```

Manual smoke:

1. `/discover` loads pairs (or cache/fallback under pairs API 429)  
2. Paste a known Base CA (e.g. a DexScreener token) → results or token page  
3. Connect wallet on Base → trade panel quotes (stock-pair or Kyber)  
4. `/profile` shows journal / sync after a fill  

Automated test suite is not the focus of v1; PRs that add Vitest/Playwright coverage are welcome.

---

## 19. Repo layout

```text
.
├── public/                 # logos, brand assets, favicon
├── src/
│   ├── app/                # pages + API routes
│   ├── components/         # UI
│   ├── hooks/              # client data / trade hooks
│   ├── lib/                # pairs, dex, kyber, journal, types
│   └── config/             # AppKit / wagmi
├── .env.example
├── LICENSE                 # MIT
├── package.json
└── README.md
```

---

## 20. Security notes

- **Never commit** `.env.local` or API keys  
- Swaps require **explicit wallet confirmation** (approve + send)  
- pairs API keyless quotas are easy to exhaust — configure a pairs API key in production  
- DEX routes go through Kyber calldata; review spender/router in wallet  
- This software is provided as-is; you are responsible for eligibility, compliance, and risk  
- Not an offer of securities; not financial advice  

---

## 21. License

[MIT](./LICENSE) © 2026 Basis

---

## 25. Token flywheel

`$BASISSOL` is live on Solana. Utility, rebates, and demand-sink rules are unpublished. This section stays empty until those terms are specified.

Intended outline (not live terms):

- Utility (rebate / discount on the 1% protocol fee, pro unlocks, staking for alerts)
- Demand sinks (burn / lock on volume tiers)
- Distribution (community, traders, builders)
- Feedback loop: more terminal usage → more demand for utility → deeper liquidity / better data

---

## 26. Token details

Official live token: **`$BASISSOL`**. Treat any other CA as unofficial.

| Field | Value |
|-------|--------|
| Name | Basis |
| Ticker | `$BASISSOL` |
| Symbol | `BASISSOL` |
| Chain | Solana |
| Contract (CA) | `GfYDs6xN3fMZLQywcJsptxkGHiGeoRXVxQXibM3wpump` |
| Pair | `3gDS9kAssm68DDU3Hv5vy2Eo9V24d8rJay7YhQu2Hr8W` |
| Decimals | 6 |
| Total supply | 1,000,000,000 |
| Mint / freeze | Revoked |
| Live | [pump.fun](https://pump.fun/coin/GfYDs6xN3fMZLQywcJsptxkGHiGeoRXVxQXibM3wpump) |
| Explorers | [Solscan](https://solscan.io/token/GfYDs6xN3fMZLQywcJsptxkGHiGeoRXVxQXibM3wpump) |
| Markets | [DexScreener pair](https://dexscreener.com/solana/3gDS9kAssm68DDU3Hv5vy2Eo9V24d8rJay7YhQu2Hr8W) |

---

Built on Base. Trade the basis, not the noise.
