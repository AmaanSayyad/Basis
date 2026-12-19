# Basis Litepaper

**Stock-pair trading terminal on Base**

Version 0.1 · December 2026  
**PDF (research paper):** [litepaper.pdf](./litepaper.pdf) · [HTML print layout](./litepaper-paper.html)  
Live: [basisbrown.xyz](https://basisbrown.xyz) · [GitHub](https://github.com/AmaanSayyad/Basis) · [X](https://x.com/Basisbrown) · [Telegram](https://t.me/basisbrown)  
Token: **`$BASISSOL`** · CA `GfYDs6xN3fMZLQywcJsptxkGHiGeoRXVxQXibM3wpump` · Pair `3gDS9kAssm68DDU3Hv5vy2Eo9V24d8rJay7YhQu2Hr8W` · [pump.fun](https://pump.fun/coin/GfYDs6xN3fMZLQywcJsptxkGHiGeoRXVxQXibM3wpump)

---

## Abstract

Basis is a Base-native trading terminal for **stock-paired markets** — onchain launches quoted against Coinbase tokenized equities (NVDA, TSLA, AAPL, and peers). Crypto already has fast memecoin desks. Base already has tokenized stocks. What was missing is a product that treats **token / stock** as a first-class pair: discover density, a **basis meter** (rich vs cheap vs the quote equity), after-hours risk when cash markets sleep, and wallet-native settlement.

This litepaper describes the problem, product, architecture, go-to-market, and roadmap. It is not a securities offering, investment memo, or financial advice. Coinbase tokenized stocks and stock-paired markets are for **eligible non-U.S. users** only.

---

## 1. Thesis

> Equities went onchain. Terminals stayed memecoin-native.  
> Basis is the desk for the **basis** — premium and discount versus tokenized stock quote assets, 24/7 on Base.

Three forces collide:

1. **Tokenized equities on Base** (Coinbase and peers) create a durable quote asset for RWA-flavored launches.
2. **Launchpads** list stock-paired markets, but UX remains launchpad-centric, not terminal-centric.
3. **Trader muscle memory** from FOMO / Axiom / Padre expects speed, tape, filters, and confirm-in-wallet — not a generic swap modal.

Basis fuses those into one surface: Discover → chart → trade → profile book.

---

## 2. Problem

| Pain | Status quo |
|------|------------|
| Stock-paired launches are hard to scan | Data lives on launchpads; no FOMO-grade discover for “quoted in NVDA” |
| Basis is invisible | No at-a-glance premium/discount vs the cash / tokenized equity |
| After-hours risk is ignored | Tokenized stocks trade around the clock; US cash does not |
| External Base CAs need another app | Leave the product for DexScreener + a random aggregator |
| Wallet history is fragmented | Fills don’t become a coherent book without journals or API keys |

Traders who care about **relative value** to a stock are forced to stitch three products together and still miss session context.

---

## 3. Solution

**One Base terminal that:**

1. **Lists** live stock-paired launches (trending / new / watchlist) with stock filters and volume gates  
2. **Scores** each row with a **basis meter** and after-hours awareness  
3. **Opens** a token desk (mark, mcap, liq, vol, chart, sticky trade rail)  
4. **Swaps** via the stock-pair rail for stock-paired launches, or via **Kyber** (approve → confirm) for external Base tokens resolved through DexScreener  
5. **Tracks** portfolio value, realized/unrealized PnL, equity curve, and activity (local journal + Basescan sync)

### Product loop

```text
Discover / search
       │
       ├─ stock-pair RWA API ──────────► stock-paired rows + basis inputs
       └─ DexScreener fallback ► any Base CA → deepest pool
                │
                ▼
        Token desk (/token/[address])
                │
       ┌────────┴────────┐
       │                 │
  stock-pair quote/prepare   Kyber route/build
  → wallet txs       → approve + swap
       │                 │
       └────────┬────────┘
                ▼
        Profile book + equity curve
```

---

## 4. Core concepts

### 4.1 Stock pair

A **stock pair** is a launch (or any Base token) whose economic quote context is a **tokenized equity** (e.g. ENERGY / NVDA). Discover is filtered to that universe by default — not the full meme firehose.

### 4.2 Basis meter

The **basis** is the premium or discount of the onchain market versus its equity reference. Basis surfaces this as a meter (cheap ↔ fair ↔ rich) so traders can act on relative value instead of absolute print alone.

Exact inputs depend on available marks (token USD, stock USD, pool state). When cash references go stale overnight, the product labels **after-hours risk** rather than pretending the NAV is fresh.

### 4.3 After-hours awareness

US cash equities close. Stock-paired markets on Base do not. Basis shows session state (e.g. US cash open vs after hours) so overnight gaps don’t silently fake traders out.

### 4.4 Dual execution path

| Path | When | How |
|------|------|-----|
| **Stock-pair rail** | Stock-paired launch indexed by stock-pair | Quote → prepare → wallet steps |
| **Kyber** | External / DexScreener-resolved Base token | Aggregator route → approve → swap calldata |

One desk; two rails; same confirm-in-wallet habit.

---

## 5. Product surface

| Surface | Job |
|---------|-----|
| **Home** | Brand, live pair preview, product story |
| **Discover** | Tape, stock chips, min volume, watchlist, search / paste CA |
| **Token desk** | Chart + mark stats + sticky trade panel |
| **Profile** | Book, PnL, equity curve, Basescan sync |

Supporting UX: partner strip ( Coinbase Stocks, Base, Uniswap, GMGN, …), mobile bottom nav, readable price formatting for tiny marks.

---

## 6. Architecture (summary)

Full diagrams (system context, sequences, dual rails, basis meter, deploy): **[Architecture](./architecture.md)**.

| Layer | Choice |
|-------|--------|
| App | Next.js 16 (App Router), React 19, TypeScript |
| Style | Tailwind CSS v4, Framer Motion |
| Wallet | Reown AppKit, wagmi 2, viem · Base `8453` |
| Data | Stock-pair launch API, DexScreener, Basescan |
| Swaps | stock-pair `/swaps/*`, Kyber aggregator |
| Charts | TradingView (equities), GMGN / DexScreener embeds, lightweight-charts |
| Deploy | Vercel |

**API surface**

| Route | Purpose |
|-------|---------|
| `GET /api/pairs` | stock-pair RWA list (+ cache / fallback) |
| `GET /api/pairs/search` | Search + DexScreener fallback |
| `GET /api/pairs/[address]` | Single token resolve |
| `POST /api/swaps/quote` · `/prepare` | stock-pair path |
| `POST /api/swaps/dex/quote` | Kyber executable quote |
| `GET /api/wallets/[address]/history` | Transfer / fill sync |

Degraded mode: when the pairs API rate-limits, short-lived cache + DexScreener keep Discover usable.

```mermaid
flowchart TD
  A[Discover / search] --> B{Source}
  B -->|stock-pair RWA| C[Stock-paired rows + basis]
  B -->|DexScreener| D[Any Base CA]
  C --> E[Token desk]
  D --> E
  E --> F{Rail}
  F -->|stock-pair| G[quote → prepare → wallet]
  F -->|Kyber| H[route → approve → swap]
  G --> I[Profile journal]
  H --> I
```

---

## 7. Market & users

**Primary users**

1. Stock-pair / basis traders scanning NVDA- and TSLA-quoted launches  
2. Base power users who paste arbitrary CAs into one terminal  
3. Eligible non-U.S. traders already in Coinbase tokenized equities / stock-pair markets  
4. Terminal maximalists (watchlist, quick buy, profile book)

**Positioning**

- Not a general DEX aggregator homepage  
- Not a launchpad marketing site  
- A **specialist desk** for stock-paired flow on Base

**Competition (conceptual)**

| Category | Gap vs Basis |
|----------|----------------|
| Memecoin terminals | No stock-pair / basis / after-hours primitives |
| Launchpads | Weak discover density & portfolio book |
| Generic wallets / swap UIs | No RWA-aware tape |
| Equity apps | Offchain hours; no onchain launch flow |

---

## 8. Go-to-market

1. **Ship the desk** — live product on Base with real stock-pair + Kyber paths  
2. **Own the narrative** — “stock pairs on Base” / Stocks Maxxing adjacent brand  
3. **Distribution** — [@Basisbrown](https://x.com/Basisbrown) · [Telegram](https://t.me/basisbrown) · Base communities · partner case cards
4. **Retention** — watchlist, profile PnL, sync trades, mobile-ready nav  
5. **Expand** — alerts, API, deeper equity marks, optional pro tier

---

## 9. Business model

### 9.1 Protocol fee → Basis Treasury

Every executed trade through Basis takes a **1% protocol fee** (100 bps) on notional. The fee is routed on Base to the **Basis Treasury** (multisig / Safe). Traders keep 99% of the economic notional after the take; pool / venue fees remain separate.

```text
Trader notional (100%)
        │
        ├─ 99% ──► swap / liquidity path (stock-pair or Kyber)
        │
        └─  1% ──► Basis Treasury (Base)
                     │
                     ├─ Product ops & data costs
                     ├─ Liquidity / maker incentives (optional)
                     └─ Runway for terminal SaaS & alerts
```

| Parameter | Value |
|-----------|--------|
| Fee | **1%** (100 bps) of trade notional |
| Recipient | **Basis Treasury** on Base (`NEXT_PUBLIC_TREASURY_ADDRESS`) |
| Applies to | stock-paired swaps + Kyber external Base swaps routed via Basis |
| Disclosure | Shown in trade UI before wallet confirm |
| Custody | None — fee is an onchain transfer / routed leg to treasury; keys stay in the trader wallet |

Treasury policy (v1 intent): fund hosting, API quotas, market-data, and product; optional share for trader incentives once volume is stable. No fee → team personal wallets.

### 9.2 Streams

| Stream | Status | Notes |
|--------|--------|--------|
| **1% protocol fee → Treasury** | Model / enabling | Primary revenue; config in `BASIS_PROTOCOL_FEE_BPS` |
| Referral / partner links (stock-pair, terminals) | Planned | Additive, not a substitute for the protocol take |
| Terminal SaaS (alerts, API, pro book) | Planned | Fee discounts or credit against the 1% for pro tiers |
| Token / flywheel | `$BASISSOL` live | Flywheel rebate terms unpublished |

**Unit economics (illustrative):** $1M monthly notional through Basis → **$10,000** to Treasury at 1%.

---

## 10. Risks & constraints

- **Eligibility** — tokenized equities / stock-paired markets may be restricted (non-U.S. only)  
- **Oracle / mark quality** — basis depends on available prices; stale cash refs in after hours  
- **Dependency** — stock-pair index / DexScreener / Kyber availability; mitigated with cache + dual rails  
- **Regulatory** — product is a frontend/terminal; not a custodian; not advice  
- **Liquidity** — stock-paired launches can be thin; UI must not oversell depth  

---

## 11. Roadmap

| Phase | Focus |
|-------|--------|
| **Now** | Discover, basis meter, after-hours, stock-pair + Kyber swaps, profile journal + sync |
| **Next** | Enable 1% fee routing to Treasury on stock-pair + Kyber, richer marks, alerts |
| **Later** | Pro SaaS, public API, optional incentive layer once retention is proven |

---

## 12. Token details

Official live token: **`$BASISSOL`** on Solana (pump.fun). Treat any other CA as unofficial.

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
| Pair chart | [DexScreener](https://dexscreener.com/solana/3gDS9kAssm68DDU3Hv5vy2Eo9V24d8rJay7YhQu2Hr8W) |
| Explorer | [Solscan](https://solscan.io/token/GfYDs6xN3fMZLQywcJsptxkGHiGeoRXVxQXibM3wpump) |

Holding or trading `$BASISSOL` is not a claim on terminal revenue. Flywheel utility is unpublished.

---

## 13. Closing

Basis exists because **relative value to a stock** is becoming a native onchain behavior on Base — and traders deserve a terminal that speaks that language fluently.

Discover the pair. Read the basis. Respect the session. Confirm in wallet.

---

### Disclaimer

This document is for informational purposes only. Nothing herein is an offer to sell or a solicitation to buy any security, token, or financial instrument. Trading cryptoassets and tokenized equities involves substantial risk of loss. Coinbase tokenized stocks and stock-paired markets are for eligible non-U.S. users only. Not available to U.S. persons. Not financial advice.

### Contact

Product: [basisbrown.xyz](https://basisbrown.xyz)  
X: [@Basisbrown](https://x.com/Basisbrown)  
Telegram: [t.me/basisbrown](https://t.me/basisbrown)  
Source: [github.com/AmaanSayyad/Basis](https://github.com/AmaanSayyad/Basis)  
Token: **`$BASISSOL`** · CA `GfYDs6xN3fMZLQywcJsptxkGHiGeoRXVxQXibM3wpump` · Pair `3gDS9kAssm68DDU3Hv5vy2Eo9V24d8rJay7YhQu2Hr8W` · [Live](https://pump.fun/coin/GfYDs6xN3fMZLQywcJsptxkGHiGeoRXVxQXibM3wpump)
