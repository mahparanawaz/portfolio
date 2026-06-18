/*
  Static hero background — shown on mobile, on prefers-reduced-motion, and as the
  Suspense fallback while the 3D chunk loads on desktop. It's a still SVG node
  network + a CSS radial wash: no canvas, no three.js, nothing downloaded, so on
  phones the heavy 3D code is never even fetched. Purely decorative → aria-hidden.
*/

// Hand-placed nodes (in an 800×600 viewBox) and the edges between nearby ones,
// matching the live field's look so the fallback feels like the same signature.
const NODES: [number, number, number][] = [
  // x, y, radius
  [120, 140, 3],
  [260, 90, 2.5],
  [360, 210, 5], // accent
  [180, 300, 3],
  [300, 380, 2.5],
  [90, 460, 3],
  [470, 120, 2.5],
  [560, 250, 3],
  [430, 330, 5], // accent
  [640, 400, 3],
  [700, 180, 2.5],
  [520, 470, 5], // accent
  [360, 520, 3],
  [220, 560, 2.5],
  [680, 540, 3],
  [760, 320, 2.5],
];
const ACCENTS = new Set([2, 8, 11]);

const EDGES: [number, number][] = [
  [0, 1], [1, 2], [0, 3], [2, 3], [3, 4], [4, 5], [2, 6], [6, 7], [7, 8],
  [2, 8], [4, 8], [7, 10], [10, 15], [7, 15], [8, 9], [9, 15], [8, 11],
  [11, 12], [12, 13], [4, 12], [9, 14], [11, 14], [14, 15],
];

export function HeroFallback() {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      {/* depth wash — keeps the hero from reading as a flat black box */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 60% at 70% 30%, rgba(242,180,65,0.07), transparent 60%), radial-gradient(50% 50% at 20% 80%, rgba(84,195,179,0.05), transparent 60%)",
        }}
      />
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 800 600"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        {EDGES.map(([a, b], i) => (
          <line
            key={i}
            x1={NODES[a][0]}
            y1={NODES[a][1]}
            x2={NODES[b][0]}
            y2={NODES[b][1]}
            stroke="var(--bone)"
            strokeOpacity={0.1}
            strokeWidth={1}
          />
        ))}
        {NODES.map(([x, y, r], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={r}
            fill={ACCENTS.has(i) ? "var(--signal)" : "var(--graphite)"}
            fillOpacity={ACCENTS.has(i) ? 0.9 : 0.55}
          />
        ))}
      </svg>
    </div>
  );
}
