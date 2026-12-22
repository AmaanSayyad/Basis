from pathlib import Path

root = Path(__file__).resolve().parents[1]

replacements = [
    ('href="https://www.base.org"', 'href="/discover"'),
    ('href="https://www.base.org/stocksmaxxing"', 'href="/discover"'),
    ('href="https://www.base.org/terms-of-service"', 'href="/discover"'),
    ("Base.org", "Discover"),
    ("base.org", "Discover"),
]

for p in (root / "src").rglob("*"):
    if p.suffix not in {".ts", ".tsx", ".css", ".md"}:
        continue
    t = p.read_text()
    nt = t
    for a, b in replacements:
        nt = nt.replace(a, b)
    if nt != t:
        p.write_text(nt)
        print("patched", p.relative_to(root))

brand = root / "public" / "brand"
brand.mkdir(parents=True, exist_ok=True)
src = root / "public" / "logos" / "stocks" / "NVDA.png"
blob = src.read_bytes() if src.exists() else b""
for name in [
    "agents-hero.png",
    "agents-grid.png",
    "agents-card-dots.png",
    "spiko-story.png",
    "trading-cards.png",
    "docs.png",
    "base-hero.png",
    "vaults-stack.png",
    "halftone-lines.png",
    "stocks-maxxing.jpg",
]:
    dest = brand / name
    if not dest.exists() and blob:
        dest.write_bytes(blob)
        print("placeholder", dest.name)

wave = brand / "wave.svg"
if not wave.exists():
    wave.write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 200">'
        '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0">'
        '<stop stop-color="#0052FF"/><stop offset="1" stop-color="#3c8aff"/>'
        "</linearGradient></defs>"
        '<path d="M0 120 Q200 40 400 120 T800 120" fill="none" stroke="url(#g)" stroke-width="8"/>'
        "</svg>\n"
    )

gi = root / ".gitignore"
gi.write_text(
    """# dependencies
/node_modules
/.pnp
.pnp.*
.yarn/*
!.yarn/patches
!.yarn/plugins
!.yarn/releases
!.yarn/versions

# testing
/coverage

# next.js
/.next/
/out/

# o1 API disk cache
.cache/

# production
/build

# misc
.DS_Store
*.pem

# debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*
.pnpm-debug.log*

# env
.env
.env.local
!.env.example

# vercel
.vercel

# typescript
*.tsbuildinfo
next-env.d.ts
"""
)

env = root / ".env.example"
if not env.exists():
    env.write_text(
        "NEXT_PUBLIC_PROJECT_ID=\nO1_API_KEY=\nBASESCAN_API_KEY=\n"
    )

print("done")
