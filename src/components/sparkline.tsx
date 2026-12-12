"use client";

import { useMemo } from "react";

export function Sparkline({
  seed,
  positive = true,
  width = 72,
  height = 28,
}: {
  seed: number;
  positive?: boolean;
  width?: number;
  height?: number;
}) {
  const points = useMemo(() => {
    const n = 18;
    let v = Math.max(seed, 0.00001);
    const vals: number[] = [];
    for (let i = 0; i < n; i++) {
      const wave = Math.sin((i + seed * 10) / 2.4) * 0.04;
      const noise = ((Math.sin(seed * 97 + i * 13) + 1) / 2 - 0.45) * 0.03;
      v = Math.max(v * (1 + wave + noise), 1e-9);
      vals.push(v);
    }
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const span = max - min || 1;
    const pad = 3;
    return vals
      .map((val, i) => {
        const x = pad + (i / (n - 1)) * (width - pad * 2);
        const y =
          height - pad - ((val - min) / span) * (height - pad * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }, [seed, width, height]);

  const stroke = positive ? "#3c8aff" : "#ff5c7a";

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-hidden"
    >
      <polyline
        fill="none"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}
