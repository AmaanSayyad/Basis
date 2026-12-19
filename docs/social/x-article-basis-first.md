# Equities went onchain. Terminals stayed memecoin-native.

**Basis is the desk for the basis.**

Stock-pair trading terminal on Base.  
Solana first for community heat. Token `$BASISSOL` is live on pump.fun.  
Building in public. Scaling with conviction.

---

## Attach these media in the article (in order)

Paste into X Articles as images / GIF / video. Paths under `docs/social/`:

| # | Slot | File / source |
|---|------|----------------|
| 1 | Hero brand | `basis-logo-fullblue.png` or `basis-logo-blue-bg.jpg` |
| 2 | Product UI photo | Screenshot Discover + basis meter from live app |
| 3 | Product GIF | Record short GIF: Discover → open desk → confirm trade |
| 4 | Litepaper live | `basis-litepaper-live.jpg` |
| 5 | Pitch deck | Screenshot / GIF of `pitch-deck.html` |
| 6 | Architecture PNG | Export system architecture Mermaid → [mermaid.live](https://mermaid.live) |
| 7 | Product loop PNG | Export product-loop Mermaid |
| 8 | Discover sequence PNG | Export Discover sequence Mermaid |
| 9 | Trade sequence PNG | Export stock-pair trade sequence Mermaid |
| 10 | TG live | `basis-tg-live.jpg` or `basis-tg-community-live.jpg` |
| 11 | Discord live | `basis-discord-community-live.jpg` |
| 12 | Community heat | `basis-1k-community.jpg` / `basis-3k-community.jpg` |
| 13 | Hiring / ambassador | `basis-hiring-glow.jpg` / `basis-ambassador-10k.jpg` |
| 14 | Alliance + YC | `basis-alliance-applied.jpg` / `basis-yc-applied.jpg` |

---

## The thesis

Crypto already has FOMO-grade memecoin desks.  
Base already has Coinbase tokenized equities.  

What was missing is a product that treats **token / stock** as a first-class pair:

- Discover density for stock-paired launches  
- A **basis meter** — rich vs cheap vs the quote equity  
- **After-hours risk** when cash markets sleep  
- Wallet-native settlement — confirm in MetaMask / Reown  

> Equities went onchain. Terminals stayed memecoin-native.  
> Basis is the desk for the premium and discount versus tokenized stock quote assets — 24/7.

Three forces finally meet:

1. **Tokenized equities on Base** — durable quote assets (NVDA, TSLA, AAPL, …)  
2. **Stock-paired launches** — stock-pair and peers list RWA markets; UX stayed launchpad-centric  
3. **Terminal muscle memory** — speed, tape, filters, confirm-in-wallet  

Basis fuses them into one surface: **Discover → chart → trade → profile book.**

---

## The problem (why another terminal)

| Pain | Status quo |
|------|------------|
| Hard to scan | Stock-paired launches live on launchpads — not a FOMO-grade tape |
| Basis is invisible | No at-a-glance rich / cheap vs the quote stock |
| After-hours ignored | Tokenized equities trade 24/7; cash does not |
| Fragmented desk | Paste a CA → DexScreener + aggregator + journal |
| Broken book | Fills don’t become a coherent portfolio |

Traders who care about **relative value** to a stock stitch three apps and still miss session context.

---

## The solution

**One Base terminal that:**

1. Lists live stock-paired launches (trending / new / watchlist) with stock filters  
2. Scores each row with a **basis meter** + after-hours awareness  
3. Opens a token desk (mark, mcap, liq, vol, chart, sticky trade rail)  
4. Swaps via **Stock-pair rail** for stock-paired launches, or **Kyber** for external Base tokens  
5. Tracks PnL, open/closed lots, equity curve (local journal + Basescan sync)  

**Pay with ETH on Base** for stock-paired buys when the route supports it — stock-pair builds ETH → stock → token in one wallet confirm.

---

## Product loop

```mermaid
flowchart TD
  A[Home / Discover] --> B{Query type}
  B -->|Stock-paired / search| C[stock-pair RWA API]
  B -->|Paste unknown CA| D[DexScreener deepest pool]
  C --> E[BasisPair row + basis meter]
  D --> E
  E --> F[Token desk]
  F --> G{Execution path}
  G -->|stock-paired launch| H[quote → prepare → wallet]
  G -->|external Base| I[Kyber approve → swap]
  H --> J[Local trade journal]
  I --> J
  J --> K[Profile book + equity curve]
```

*[Insert exported PNG of this diagram]*

---

## System architecture

```mermaid
flowchart LR
  Trader((Trader))
  subgraph Basis["Basis · Next.js on Vercel"]
    UI[Pages + hooks]
    API[App Router APIs]
  end
  Launch[stock-pair launch venue]
  DS[DexScreener]
  Kyber[KyberSwap]
  Wallet[Reown / wagmi]
  Chain[Base 8453]
  Scan[Basescan]
  Stocks[Coinbase tokenized stocks]

  Trader --> UI
  UI --> API
  API --> Launch
  API --> DS
  API --> Kyber
  API --> Scan
  UI --> Wallet
  Wallet --> Chain
  Launch -.-> Stocks
  Chain -.-> Stocks
```

*[Insert exported PNG]*

### Stack

Next.js 16 · Reown / wagmi · Base 8453 · DexScreener · Kyber · GMGN charts · Vercel  

Solana: community + live `$BASISSOL` on pump.fun.  
Base — stock-pair rails and the live desk.

---

## Sequence: Discover & search

```mermaid
sequenceDiagram
  autonumber
  actor Trader
  participant UI as Basis UI /discover
  participant API as Next.js /api/pairs*
  participant Launch as Stock-pair launch API
  participant Cache as Disk cache
  participant DS as DexScreener

  Trader->>UI: Open Discover / paste CA / search
  UI->>API: GET /api/pairs or /search
  API->>Launch: List / search RWA launches

  alt stock-pair OK
    Launch-->>API: Stock-paired launches
    API->>Cache: Refresh snapshot
    API-->>UI: BasisPair[] + basis inputs
  else stock-pair 429 / unavailable
    API->>Cache: Read last good pairs
    opt No hit / external CA
      API->>DS: Resolve Base token / deepest pool
      DS-->>API: Token + pair meta
    end
    API-->>UI: Cached / DexScreener rows
  end

  UI-->>Trader: Feed, stock chips, watchlist, open desk
```

*[Insert exported PNG]*

---

## Sequence: Trade (stock-paired)

```mermaid
sequenceDiagram
  autonumber
  actor Trader
  participant UI as Trade panel
  participant API as Next.js API
  participant Launch as stock-pair swaps
  participant Wallet as Wallet wagmi/Reown
  participant Base as Base chain

  Trader->>UI: Side + size → Confirm
  UI->>API: POST /api/swaps/quote
  API->>Launch: Quote (optional ETH settlement)
  Launch-->>API: Quote + steps
  API-->>UI: SwapQuote

  UI->>API: POST /api/swaps/prepare
  API->>Launch: Prepare txs
  Launch-->>API: Unsigned steps
  API-->>UI: Prepared transactions

  loop Each step
    UI->>Wallet: Sign / send
    Wallet->>Base: Broadcast
    Base-->>Wallet: Receipt
  end

  UI->>UI: Journal fill → Profile book
```

*[Insert exported PNG]*

---

## Dual execution rails

| Path | When | How |
|------|------|-----|
| **Stock-pair rail** | Stock-paired launch | Quote → prepare → wallet (ETH or stock settlement) |
| **Kyber** | External Base token via DexScreener | Route → approve → swap |

One desk. Two rails. Same confirm-in-wallet habit.

---

## Surfaces that matter

| Surface | Job |
|---------|-----|
| **Home** | Brand + live pair preview |
| **Discover** | Tape, stock chips, watchlist, search / paste |
| **Token desk** | Chart + mark + sticky trade panel |
| **Profile** | Book, PnL, equity curve, sync |

*[Insert product screenshots / short GIF of Discover → Trade → Profile]*

---

## Business model

**1% protocol fee** on Basis-routed notional → **Basis Treasury** (Safe on Base).  
Traders keep 99%. Venue / LP fees stay separate.

Illustrative: $1M monthly notional → $10K to Treasury.

---

## Roadmap

**Now** — Desk v1: Discover, meter, after-hours, stock-pair + Kyber, profile journal  
**Next** — Wire 1% → Treasury, alerts, deeper equity marks, Solana wallet surface  
**Later** — Pro SaaS, public API, optional incentives  

**Token** — Live **`$BASISSOL`** on **pump.fun (Solana)**.  
CA: `GfYDs6xN3fMZLQywcJsptxkGHiGeoRXVxQXibM3wpump`  
Pair: `3gDS9kAssm68DDU3Hv5vy2Eo9V24d8rJay7YhQu2Hr8W`  
Live: https://pump.fun/coin/GfYDs6xN3fMZLQywcJsptxkGHiGeoRXVxQXibM3wpump

---

## What we’ve shipped in public

- Live terminal on Base  
- Litepaper (research paper PDF)  
- Pitch deck  
- Open-source repo  
- Telegram + Discord communities  
- Ambassador + builder hiring tracks  
- Applied to Alliance + Y Combinator  

Building in public. Nothing hidden.

---

## Read everything

**Product** → https://basisbrown.xyz  
**Discover** → https://basisbrown.xyz/discover  
**Litepaper PDF** → https://basisbrown.xyz/docs/litepaper.pdf  
**Litepaper MD** → https://basisbrown.xyz/docs/litepaper.md  
**Architecture** → https://basisbrown.xyz/docs/architecture.md  
**Pitch deck** → https://basisbrown.xyz/docs/pitch-deck.html  
**GitHub** → https://github.com/AmaanSayyad/Basis  

**X** → https://x.com/Basisbrown  
**Telegram** → https://t.me/basisbrown  
**Discord** → https://discord.gg/wSquD4PXVR  

**stock-pair launch venue** → #  
**DexScreener (Base)** → https://dexscreener.com/base  

---

## Closing

Discover the pair.  
Read the basis.  
Respect the session.  
Confirm in wallet.

Solana for the launch culture.  
Base for the stock-pair rails.  
`$BASISSOL` is live on pump.fun.  
CA: `GfYDs6xN3fMZLQywcJsptxkGHiGeoRXVxQXibM3wpump`

If you’ve ever slept under a desk at a hackathon —  
one weekend can rewrite your whole timeline.

**Be Early. Be OG. Be Based.**

@Basisbrown · @solana · @buildonbase

*Not financial advice. Coinbase tokenized stocks & stock-paired markets are for eligible non-U.S. users only. Not available to U.S. persons.*
