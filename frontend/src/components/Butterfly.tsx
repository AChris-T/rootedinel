import type { CSSProperties } from "react";

export function Butterfly({ className, delay = 0 }: { className: string; delay?: number }) {
  const wing =
    "M2 0C10-34 46-50 58-34C66-20 44-2 24 2C44 4 48 24 36 34C22 42 6 20 2 6Z";
  return (
    <div className={`butterfly ${className}`} style={{ "--delay": `${delay}s` } as CSSProperties}>
      <svg viewBox="-64 -54 128 100" className="w-full overflow-visible">
        {[1, -1].map((side) => (
          <g key={side} transform={`scale(${side} 1)`}>
            <g className="flap">
              <path d={wing} fill="url(#petal)" stroke="#a5682f" strokeWidth="2" />
              <path d="M8-6Q26-22 46-32M10-1Q28-8 48-20M10 8Q22 18 32 26" fill="none" stroke="#a5682f" strokeWidth="2" />
            </g>
          </g>
        ))}
        <path d="M0-12V20M0-12Q-4-26-12-30M0-12Q4-26 12-30" stroke="#fbf3e4" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      </svg>
    </div>
  );
}
