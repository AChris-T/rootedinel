import type { CSSProperties, ReactNode } from "react";

type Point = [number, number];

const vars = (values: Record<string, string | number>) => values as CSSProperties;

/** Shared gradients. Rendered once; every botanical SVG on the page refers to them. */
export function BotanicalDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <linearGradient id="leaf-light" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a5754f" />
          <stop offset="0.55" stopColor="#7b5036" />
          <stop offset="1" stopColor="#51301f" />
        </linearGradient>
        <linearGradient id="leaf-dark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#875a3b" />
          <stop offset="1" stopColor="#432517" />
        </linearGradient>
        <linearGradient id="petal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6e3bd" />
          <stop offset="0.5" stopColor="#e3bf82" />
          <stop offset="1" stopColor="#b97f3c" />
        </linearGradient>
        <linearGradient id="berry" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6e3bd" />
          <stop offset="1" stopColor="#c08a45" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Moves with the pointer; larger depth feels closer to the viewer. */
export function Layer({ depth, children }: { depth: number; children: ReactNode }) {
  return (
    <g className="layer" style={vars({ "--depth": depth })}>
      {children}
    </g>
  );
}

export function Leaf({
  base,
  tip,
  width = 0.36,
  delay = 0,
}: {
  base: Point;
  tip: Point;
  width?: number;
  delay?: number;
}) {
  const dx = tip[0] - base[0];
  const dy = tip[1] - base[1];
  const length = Math.round(Math.hypot(dx, dy));
  const angle = ((Math.atan2(dx, -dy) * 180) / Math.PI).toFixed(1);
  const w = Math.round(length * width);
  const at = (t: number) => Math.round(-length * t);

  return (
    <g transform={`translate(${base[0]} ${base[1]}) rotate(${angle})`}>
      <g className="sway" style={vars({ "--delay": `${delay}s` })}>
        <g className="grow" style={vars({ "--delay": `${delay}s` })}>
          <path
            d={`M0 0C${w} ${at(0.22)} ${w} ${at(0.68)} 0 ${-length}C${-w} ${at(0.68)} ${-w} ${at(0.22)} 0 0Z`}
            fill="url(#leaf-light)"
          />
          <path
            d={`M0 0C${w} ${at(0.22)} ${w} ${at(0.68)} 0 ${-length}Q${Math.round(w * 0.12)} ${at(0.5)} 0 0Z`}
            fill="url(#leaf-dark)"
          />
          <g fill="none" stroke="#2f1a10" strokeLinecap="round" strokeWidth={Math.max(1, length / 70)}>
            <path d={`M0 0Q${Math.round(w * 0.12)} ${at(0.5)} 0 ${at(0.9)}`} />
            {[0.22, 0.4, 0.58].map((t) => (
              <path
                key={t}
                opacity="0.7"
                d={`M${Math.round(w * 0.05)} ${at(t)}Q${Math.round(w * 0.3)} ${at(t + 0.06)} ${Math.round(w * 0.48)} ${at(t + 0.17)}M${Math.round(w * 0.05)} ${at(t)}Q${Math.round(-w * 0.26)} ${at(t + 0.06)} ${Math.round(-w * 0.44)} ${at(t + 0.17)}`}
              />
            ))}
          </g>
          <path
            d={`M${Math.round(-w * 0.52)} ${at(0.42)}Q${Math.round(-w * 0.56)} ${at(0.62)} ${Math.round(-w * 0.32)} ${at(0.78)}`}
            fill="none"
            stroke="#d8ab7c"
            strokeLinecap="round"
            strokeWidth={Math.max(1.5, length / 45)}
            opacity="0.55"
          />
        </g>
      </g>
    </g>
  );
}

export function Stem({ d, delay = 0 }: { d: string; delay?: number }) {
  return (
    <path
      className="draw"
      style={vars({ "--delay": `${delay}s` })}
      d={d}
      pathLength={1}
      fill="none"
      stroke="#96714f"
      strokeWidth="5"
      strokeLinecap="round"
    />
  );
}

const STAMENS: Point[] = [
  [0, 0], [-13, -9], [2, -17], [16, -8], [15, 9], [1, 17], [-14, 9], [-24, -1], [27, 1],
];

export function Flower({
  at,
  size,
  petals = [-8, 52, 108, 172, 232, 296],
  delay = 0,
}: {
  at: Point;
  size: number;
  petals?: number[];
  delay?: number;
}) {
  return (
    <g transform={`translate(${at[0]} ${at[1]}) scale(${size / 100})`}>
      <g className="breathe">
        {petals.map((angle, i) => (
          <g key={angle} transform={`rotate(${angle})`}>
            <g className="bloom" style={vars({ "--delay": `${(delay + i * 0.12).toFixed(2)}s` })}>
              <path
                d="M0 0C-16-24-52-50-47-79C-43-101-19-105-5-94C9-108 40-103 47-79C52-52 18-24 0 0Z"
                fill="url(#petal)"
              />
              <path d="M0 0C18-24 52-52 47-79C44-91 36-98 27-100C38-70 18-36 0 0Z" fill="#a9692c" opacity="0.32" />
              <path
                d="M0-24Q-3-52-1-78M-5-26Q-20-48-23-72M5-26Q20-48 23-70M-9-28Q-28-42-35-60M9-28Q28-42 36-58"
                fill="none"
                stroke="#a5682f"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </g>
          </g>
        ))}
        {STAMENS.map(([x, y], i) => (
          <circle
            key={i}
            className="pop"
            style={vars({ "--delay": `${(delay + 0.8 + i * 0.04).toFixed(2)}s` })}
            cx={x}
            cy={y}
            r="4.4"
            fill="#fffaf0"
          />
        ))}
      </g>
    </g>
  );
}

const BERRIES: [number, number, number][] = [
  [-160, -34, 20], [-132, -15, 10], [-150, 12, -40], [-124, 14, 60], [-96, -34, 0],
  [-80, -66, 70], [-78, -18, -50], [-108, 6, 5], [-118, 24, -20], [-62, 24, 60],
  [-88, 34, 70], [-72, 46, -45], [-40, 34, 60], [-34, -26, 5],
];

/** A sprig of berries whose stalk starts at `at`. */
export function Berries({
  at,
  rotate = 0,
  scale = 1,
  delay = 0,
}: {
  at: Point;
  rotate?: number;
  scale?: number;
  delay?: number;
}) {
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${rotate}) scale(${scale})`}>
      <g className="sway" style={vars({ "--delay": `${delay}s` })}>
        <path
          className="draw"
          style={vars({ "--delay": `${delay}s` })}
          pathLength={1}
          d="M0 0Q-60-28-128-20L-160-34M-50-19Q-62-28-80-66M-64-22L-96-34M-46-17L-34-26M-86-23L-78-18M-128-20L-150 12M0 0Q-50-6-108 6L-124 14M-60-4L-62 24M-82 0L-118 24M-68-3L-88 34M-50-4L-72 46M-34-4L-40 34"
          fill="none"
          stroke="#a5856b"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {BERRIES.map(([x, y, angle], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`}>
            <ellipse
              className="pop"
              style={vars({ "--delay": `${(delay + 0.7 + i * 0.05).toFixed(2)}s` })}
              rx="9.5"
              ry="6.5"
              fill="url(#berry)"
            />
          </g>
        ))}
      </g>
    </g>
  );
}
