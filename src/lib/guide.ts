export type GuideStep = {
  id: string;
  title: string;
  body: string;
  hint?: string;
  /** `data-guide` attribute value on the target element */
  target: string;
  /** Route that must be active before highlighting */
  route: string;
  placement?: "auto" | "top" | "bottom" | "left" | "right";
};

/**
 * OpenGap-style spotlight tour - each step navigates, waits for the route,
 * then scrolls to & highlights a real UI target.
 */
export const GUIDE_STEPS: GuideStep[] = [
  {
    id: "hero",
    title: "What Basis is",
    body: "Basis is a trading terminal for stock-paired markets on Base. Discover launches quoted in Coinbase tokenized equities, read the premium or discount versus the quote stock, then confirm swaps in your wallet.",
    hint: "FOMO-style tape - for token / stock.",
    target: "hero",
    route: "/",
    placement: "bottom",
  },
  {
    id: "pairs",
    title: "Live stock pairs",
    body: "These rows are launches quoted in tokenized equities (NVDA, TSLA, …). Mcap is the print; the colored % is a rough basis signal versus the quote stock.",
    hint: "Open Discover for the full tape.",
    target: "pairs",
    route: "/",
    placement: "right",
  },
  {
    id: "meter",
    title: "Basis meter",
    body: "The basis is how rich or cheap the onchain market looks versus its equity reference. Cheap ↔ fair ↔ rich - trade relative value, not just the absolute print.",
    target: "meter",
    route: "/",
    placement: "top",
  },
  {
    id: "session",
    title: "After-hours risk",
    body: "US cash equities close. Stock-paired markets on Base do not. Session state lives in the header so overnight prints don’t fake you out when cash marks go stale.",
    hint: "US cash open vs After hours.",
    target: "session",
    route: "/",
    placement: "bottom",
  },
  {
    id: "stocks",
    title: "Filter by quote stock",
    body: "Discover filters to the stock-pair universe. Tap NVDA, TSLA, AAPL, and peers to scan only launches quoted in that equity.",
    hint: "Not the full meme firehose.",
    target: "stocks",
    route: "/discover",
    placement: "bottom",
  },
  {
    id: "search",
    title: "Search or paste a CA",
    body: "Search by symbol or paste any 0x contract. Stock-paired launches stay on the stock-pair rail; unknown Base tokens resolve through DexScreener.",
    target: "search",
    route: "/discover",
    placement: "bottom",
  },
  {
    id: "tape",
    title: "The tape",
    body: "This is the live Discover board - trending, new, watchlist, and volume gates. Open a row to chart and trade from the token desk.",
    target: "tape",
    route: "/discover",
    placement: "top",
  },
  {
    id: "trade",
    title: "Trade from your wallet",
    body: "On the token desk, set side and size, then confirm. Stock-paired launches use quote → prepare → wallet steps. External Base tokens use Kyber (approve → swap).",
    hint: "Review spender / router before signing.",
    target: "trade",
    route: "/",
    placement: "top",
  },
  {
    id: "book",
    title: "Your book",
    body: "Profile tracks portfolio value, open and closed lots, equity curve, and activity. Fills stay in a local journal; Sync merges Basescan history.",
    target: "book",
    route: "/profile",
    placement: "bottom",
  },
  {
    id: "connect",
    title: "Connect, then trade",
    body: "Connect a wallet on Base (8453). Start on Discover, open a pair, read the basis and session, then confirm in wallet. Tokenized stocks are for eligible non-U.S. users only.",
    hint: "Not financial advice.",
    target: "connect",
    route: "/discover",
    placement: "bottom",
  },
];

export const GUIDE_STORAGE_KEY = "basis.guide.seen.v3";

export function guideSelector(target: string): string {
  return `[data-guide="${target}"]`;
}
