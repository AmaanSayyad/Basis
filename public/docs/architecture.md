# Basis architecture

Stock-pair trading terminal on Base — system context, component map, data & trade flows.

**Live:** [basisbrown.xyz](https://basisbrown.xyz) · **Repo:** [AmaanSayyad/Basis](https://github.com/AmaanSayyad/Basis)  
**Token `$BASISSOL`:** CA `GfYDs6xN3fMZLQywcJsptxkGHiGeoRXVxQXibM3wpump` · Pair `3gDS9kAssm68DDU3Hv5vy2Eo9V24d8rJay7YhQu2Hr8W` · [pump.fun](https://pump.fun/coin/GfYDs6xN3fMZLQywcJsptxkGHiGeoRXVxQXibM3wpump)

Related: [Litepaper](./litepaper.md) · [Pitch deck](./pitch-deck.html) · [README](../README.md) · [GitHub](https://github.com/AmaanSayyad/Basis) · [X](https://x.com/Basisbrown) · [Telegram](https://t.me/basisbrown)

---

## 1. System context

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

---

## 2. Product loop

```mermaid
flowchart TD
  A[Home / Discover] --> B{Query type}
  B -->|Stock-paired / search| C[stock-pair RWA API]
  B -->|Paste unknown CA| D[DexScreener deepest pool]
  C --> E[BasisPair row + basis meter]
  D --> E
  E --> F[Token desk /token/address]
  F --> G{Execution path}
  G -->|source = stock-pair| H[stock-pair quote → prepare → wallet steps]
  G -->|source = dexscreener| I[Kyber route → approve → swap]
  H --> J[Local trade journal]
  I --> J
  J --> K[Profile book + equity curve]
  K -->|Sync trades| L[Basescan / stock-pair activity merge]
  L --> K
```

---

## 3. Component architecture

```mermaid
flowchart TB
  subgraph Client["Browser"]
    Pages["app pages<br/>/ · /discover · /token · /profile"]
    Comp["components<br/>trade panel · charts · basis meter"]
    Hooks["hooks<br/>usePairs · useSwapTrade · useTradeHistory · useWatchlist"]
    Journal["localStorage<br/>basis.trades.v1"]
    WalletClient["wagmi + Reown AppKit"]
  end

  subgraph Server["Next.js server · Vercel"]
    PairsAPI["/api/pairs*"]
    SwapsAPI["/api/swaps/*"]
    HistAPI["/api/wallets/.../history"]
    Lib["lib/<br/>stock-pair · dexscreener · kyber · wallet-history"]
    Disk[".cache/stock-pair-pairs.json"]
  end

  subgraph External["External"]
    Launch[pairs API]
    DS[DexScreener]
    Kyber[Kyber]
    Scan[Basescan]
    Base[Base chain]
  end

  Pages --> Comp
  Comp --> Hooks
  Hooks --> PairsAPI
  Hooks --> SwapsAPI
  Hooks --> HistAPI
  Hooks --> Journal
  Hooks --> WalletClient
  WalletClient --> Base
  PairsAPI --> Lib
  SwapsAPI --> Lib
  HistAPI --> Lib
  Lib --> Launch
  Lib --> DS
  Lib --> Kyber
  Lib --> Scan
  Lib --> Disk
```

### Repo map

```text
src/
  app/           # Routes + API
  components/    # Terminal UI, brand, charts
  hooks/         # Client data / trade / watchlist
  lib/           # stock-pair, DexScreener, Kyber, journal, types
  config/        # wagmi / AppKit
public/
  logos/ · brand/ · docs/
docs/
  litepaper.md · pitch-deck.html · architecture.md
```

---

## 4. API surface

```mermaid
flowchart LR
  subgraph Read
    A["GET /api/pairs"]
    B["GET /api/pairs/search"]
    C["GET /api/pairs/[address]"]
    D["GET /api/wallets/[address]/history"]
  end
  subgraph WriteTrade
    E["POST /api/swaps/quote"]
    F["POST /api/swaps/prepare"]
    G["POST /api/swaps/dex/quote"]
  end
  A --> Launch[(stock-pair)]
  B --> Launch
  B --> DS[(DexScreener)]
  C --> Launch
  C --> DS
  D --> Launch
  D --> Scan[(Basescan)]
  E --> Launch
  F --> Launch
  G --> Kyber[(Kyber)]
```

| Route | Purpose |
|-------|---------|
| `GET /api/pairs` | stock-pair RWA list (+ cache / fallback) |
| `GET /api/pairs/search` | Search + DexScreener fallback |
| `GET /api/pairs/[address]` | Single token resolve |
| `POST /api/swaps/quote` | stock-pair quote |
| `POST /api/swaps/prepare` | stock-pair prepare unsigned steps |
| `POST /api/swaps/dex/quote` | Kyber executable quote |
| `GET /api/wallets/[address]/history` | Transfer / fill sync |

---

## 5. Sequence: Discover & search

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
    API->>Cache: Refresh short-lived snapshot
    API-->>UI: BasisPair[] + basis inputs
  else stock-pair 429 / unavailable
    API->>Cache: Read last good pairs
    opt No hit / external CA
      API->>DS: Resolve Base token / deepest pool
      DS-->>API: Token + pair meta
    end
    API-->>UI: Cached / DexScreener rows (degraded)
  end

  UI-->>Trader: Feed, stock chips, watchlist, open desk
```

---

## 6. Sequence: Trade stock-paired launch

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
  API->>Launch: Quote
  Launch-->>API: Quote steps / amounts
  API-->>UI: SwapQuote

  UI->>API: POST /api/swaps/prepare
  API->>Launch: Prepare txs
  Launch-->>API: Unsigned steps
  API-->>UI: Prepared calls

  loop Each step (approve / swap / permit)
    UI->>Wallet: Request signature / send
    Wallet->>Base: Submit
    Base-->>Wallet: Receipt
    Wallet-->>UI: Confirmed
  end

  UI->>UI: recordTrade local journal
  UI-->>Trader: Success → Profile curve
```

---

## 7. Sequence: Trade external Base token (Kyber)

```mermaid
sequenceDiagram
  autonumber
  actor Trader
  participant UI as Trade panel
  participant API as /api/swaps/dex/quote
  participant Kyber as KyberSwap Aggregator
  participant Wallet as Wallet wagmi/Reown
  participant Token as ERC-20
  participant Router as Kyber Router Base

  Trader->>UI: Trade DexScreener / external pair
  UI->>API: POST dex quote tokenIn/Out amount
  API->>Kyber: GET /routes → POST /route/build
  Kyber-->>API: Calldata + amountOut + router
  API-->>UI: DexSwapQuote

  opt Allowance too low
    UI->>Wallet: approve spender=router
    Wallet->>Token: approve
    Token-->>Wallet: Receipt
  end

  UI->>Wallet: sendTransaction router calldata
  Wallet->>Router: Swap
  Router-->>Wallet: Receipt
  Wallet-->>UI: Tx hash

  UI->>UI: recordTrade local journal
  UI-->>Trader: Success
```

---

## 8. Sequence: Profile history sync

```mermaid
sequenceDiagram
  autonumber
  actor Trader
  participant UI as /profile
  participant Journal as localStorage journal
  participant API as /api/wallets/address/history
  participant Scan as Basescan API

  Trader->>UI: Connect wallet → open Profile
  UI->>Journal: Load open / closed / activity
  Journal-->>UI: Local fills + equity points

  Trader->>UI: Sync trades
  UI->>API: GET history address
  API->>Scan: Token transfers / txs
  Scan-->>API: Transfer rows
  API-->>UI: Normalized activity
  UI->>Journal: Merge + dedupe
  UI-->>Trader: Updated book + portfolio chart
```

---

## 9. Sequence: end-to-end request path

```mermaid
sequenceDiagram
  autonumber
  actor Trader
  participant Edge as Vercel / Next.js
  participant Hooks as Client hooks
  participant Lib as lib  dex · kyber
  participant Ext as External APIs
  participant Chain as Base 8453

  Trader->>Edge: Browse /discover /token /profile
  Edge->>Hooks: Hydrate client UI
  Hooks->>Edge: Call App Router APIs
  Edge->>Lib: Server fetch / build
  Lib->>Ext: DexScreener · Kyber · Basescan
  Ext-->>Lib: JSON quotes / pairs / history
  Lib-->>Edge: Normalized DTOs
  Edge-->>Hooks: API responses
  Hooks->>Chain: Wallet confirm when trading
  Chain-->>Hooks: Receipts
  Hooks-->>Trader: Desk + journal updates
```

---

## 10. Dual execution rails

```mermaid
flowchart TD
  Start[Token desk open] --> Src{pair.source}
  Src -->|stock-pair| O1Q[POST /api/swaps/quote]
  O1Q --> O1P[POST /api/swaps/prepare]
  O1P --> W1[Wallet confirms each step]
  Src -->|dexscreener / external| KQ[POST /api/swaps/dex/quote]
  KQ --> Allow{Allowance OK?}
  Allow -->|No| Appr[ERC-20 approve router]
  Allow -->|Yes| Swap
  Appr --> Swap[sendTransaction Kyber calldata]
  W1 --> J[recordTrade]
  Swap --> J
  J --> P[Profile equity curve]
```

---

## 11. Basis meter & after-hours

```mermaid
flowchart TD
  In[Token USD mark + stock / quote context] --> Ratio[Compute relative richness]
  Ratio --> Bps[basisBps on BasisPair]
  Bps --> Meter[UI meter cheap ↔ fair ↔ rich]

  Session{US cash session}
  Session -->|Open| Live[Normal mark confidence]
  Session -->|Closed / holiday| AH[After-hours risk label]
  AH --> Meter
  Live --> Meter
```

```mermaid
stateDiagram-v2
  [*] --> Unknown
  Unknown --> CashOpen: US equity session open
  Unknown --> AfterHours: Session closed
  CashOpen --> AfterHours: Bell / holiday
  AfterHours --> CashOpen: Next session open
  CashOpen --> ShowBasis: Fresh cash ref available
  AfterHours --> ShowBasisCautious: Stale cash ref · risk callout
  ShowBasis --> [*]
  ShowBasisCautious --> [*]
```

---

## 12. Degraded Discover mode

```mermaid
flowchart TD
  Req[GET /api/pairs] --> Call[Fetch stock-pair RWA list]
  Call -->|200| Ok[Normalize BasisPair[]]
  Ok --> Write[Write disk cache]
  Write --> Res[Return live rows]
  Call -->|429 / 5xx| Cache{Disk cache fresh?}
  Cache -->|Yes| Soft[Return cached rows]
  Cache -->|No| FB[FALLBACK_PAIRS snapshot]
  Soft --> Deg[UI: degraded banner optional]
  FB --> Deg
```

---

## 13. Data model (core)

```mermaid
erDiagram
  BasisPair ||--o| QuoteStock : quoted_in
  BasisPair {
    string address
    string symbol
    string name
    number priceUsd
    number marketCap
    number liquidityUsd
    number volume24h
    number basisBps
    string source
  }
  QuoteStock {
    string symbol
    string address
    string logo
  }
  TradeRecord ||--|| BasisPair : about
  TradeRecord {
    string id
    string side
    number sizeUsd
    number priceUsd
    string txHash
    number ts
  }
  WalletBook ||--o{ TradeRecord : contains
  WalletBook {
    string address
    number portfolioUsd
    number realizedPnl
    number unrealizedPnl
  }
```

---

## 14. Deployment

```mermaid
flowchart LR
  Dev[Developer] -->|git push| GH[GitHub AmaanSayyad/Basis]
  GH -->|Vercel deploy| Edge[Vercel Edge / Node]
  Edge --> App[Next.js App Router]
  User[Trader] -->|HTTPS| App
  App -->|server fetch| Ext[DexScreener · Kyber · Basescan]
  User -->|wallet RPC| Base[Base 8453]
```

| Layer | Choice |
|-------|--------|
| App | Next.js 16, React 19, TypeScript |
| Style | Tailwind CSS v4, Framer Motion |
| Wallet | Reown AppKit, wagmi 2, viem · Base `8453` |
| Data | stock-pair, DexScreener, Basescan |
| Swaps | stock-pair `/swaps/*`, Kyber aggregator |
| Charts | TradingView, GMGN / DexScreener, lightweight-charts |
| Host | Vercel |

---

## 15. Protocol fee → Treasury (1%)

```mermaid
flowchart TD
  Trade[Trader confirms swap] --> Notional[Notional 100%]
  Notional --> Split{BASIS_PROTOCOL_FEE_BPS = 100}
  Split -->|99%| Rail{Execution rail}
  Rail -->|stock-pair| Launch[stock-pair quote / prepare steps]
  Rail -->|Kyber| K[Kyber route + build]
  Split -->|1%| Treas[Basis Treasury Base]
  Treas --> Policy[Ops · API · data · incentives]
  Launch --> Done[Fill + journal]
  K --> Done
```

| Knob | Source |
|------|--------|
| Fee bps | `BASIS_PROTOCOL_FEE_BPS` = `100` (1%) |
| Treasury | `NEXT_PUBLIC_TREASURY_ADDRESS` or `BASIS_TREASURY_ADDRESS` |
| Helpers | `src/lib/fees.ts` — `splitProtocolFee`, `protocolFeeLabel` |

Fee is disclosed before wallet confirm. No custody — keys stay in the trader wallet; treasury is a normal onchain recipient.

---

## 16. Security & trust boundaries

```mermaid
flowchart TB
  subgraph Trust["User-controlled"]
    Keys[Private keys in wallet]
    Confirm[Explicit approve / send]
  end
  subgraph App["Basis frontend + BFF"]
    Env[Server env: pairs API key · BASESCAN_API_KEY]
    Pub[NEXT_PUBLIC_PROJECT_ID]
    NoCustody[No custody · no server-side signing]
  end
  subgraph Chain["Base"]
    ERC20[Token contracts]
    Routers[stock-pair steps / Kyber router]
  end

  Keys --> Confirm
  Confirm --> Routers
  App --> Env
  App --> Pub
  App -.->|builds calldata only| Routers
  Routers --> ERC20
```

- Keys never leave the wallet; Basis never signs.
- Review spender / router in the wallet UI before confirm.
- Do not commit `.env.local`.

---

## 17. Token details

| Field | Value |
|-------|--------|
| Ticker | `$BASISSOL` |
| Name | Basis |
| Chain | Solana |
| CA | `GfYDs6xN3fMZLQywcJsptxkGHiGeoRXVxQXibM3wpump` |
| Pair | `3gDS9kAssm68DDU3Hv5vy2Eo9V24d8rJay7YhQu2Hr8W` |
| Live | [pump.fun](https://pump.fun/coin/GfYDs6xN3fMZLQywcJsptxkGHiGeoRXVxQXibM3wpump) |

---

## Disclaimer

Informational only. Not financial advice. Coinbase tokenized stocks and stock-paired markets are for **eligible non-U.S. users** only.
