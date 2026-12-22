# basis

Stock-pair trading terminal for [o1](https://launch.o1.exchange/?market=rwa) launches on Base — FOMO-style discover feed with a basis meter, after-hours awareness, and one-click trade into o1.

## Stack

- Next.js 16 (App Router) + Tailwind CSS v4 + Framer Motion
- wagmi / viem (Base, injected wallet)
- lightweight-charts for token mark charts
- Live data from `api.launch.o1.exchange` (`market=rwa`)

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Optional: copy `.env.example` → `.env.local` and set `O1_API_KEY` if you have one.

## Routes

| Path | What |
|------|------|
| `/` | Brand landing + live hero pairs |
| `/discover` | Terminal: filters, watchlist, feed, board, quick buy |
| `/token/[address]` | Pair desk: chart, basis meter, trade panel → o1 |

## Notes

- Coinbase tokenized stocks / stock-paired markets are for eligible non-U.S. users only.
- Quick buy / trade CTAs deep-link into the o1 Launchpad pool for that token.
- Not financial advice.

## Architecture
- Next.js App Router on Base (8453)
- o1 Launchpad for stock-paired markets; DexScreener/Kyber for custom Base tokens
- Reown AppKit + wagmi for wallet UX

## Security notes
- Never commit `.env.local`
- Prefer O1_API_KEY for production swap reliability
- DEX quotes execute only after explicit wallet confirmation

## Deploy
Vercel project linked to this repo. Set `NEXT_PUBLIC_PROJECT_ID`, optional `O1_API_KEY` and `BASESCAN_API_KEY`.
