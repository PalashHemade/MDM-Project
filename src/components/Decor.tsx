// Decorative graphics: interlocking flag-colour "tracks" (inspired by the
// Forum pour l'avenir hero) and Bauhaus geometric shapes (Werkbund).
// Purely visual — always aria-hidden.

type Pt = [number, number];

const TRACK_COLORS = ["var(--red)", "var(--gold)", "#f5f2ea", "#3d3d3d"];

/**
 * Turns an orthogonal polyline into separately-coloured segments: each
 * straight run and each rounded corner is its own path, cycling colours.
 */
function trackSegments(points: Pt[], r: number, colorOffset: number) {
  const segs: { d: string; color: string }[] = [];
  let colorIdx = colorOffset;
  const next = () => TRACK_COLORS[colorIdx++ % TRACK_COLORS.length];
  const unit = (a: Pt, b: Pt): Pt => {
    const dx = Math.sign(b[0] - a[0]);
    const dy = Math.sign(b[1] - a[1]);
    return [dx, dy];
  };

  let cursor: Pt = points[0];
  for (let i = 1; i < points.length; i++) {
    const p = points[i];
    const isCorner = i < points.length - 1;
    const d1 = unit(points[i - 1], p);
    const lineEnd: Pt = isCorner ? [p[0] - d1[0] * r, p[1] - d1[1] * r] : p;
    if (lineEnd[0] !== cursor[0] || lineEnd[1] !== cursor[1]) {
      segs.push({ d: `M${cursor[0]} ${cursor[1]}L${lineEnd[0]} ${lineEnd[1]}`, color: next() });
    }
    if (isCorner) {
      const d2 = unit(p, points[i + 1]);
      const arcEnd: Pt = [p[0] + d2[0] * r, p[1] + d2[1] * r];
      const sweep = d1[0] * d2[1] - d1[1] * d2[0] > 0 ? 1 : 0;
      segs.push({ d: `M${lineEnd[0]} ${lineEnd[1]}A${r} ${r} 0 0 ${sweep} ${arcEnd[0]} ${arcEnd[1]}`, color: next() });
      cursor = arcEnd;
    }
  }
  return segs;
}

const TRACKS: Pt[][] = [
  [[-40, 360], [160, 360], [160, 200], [400, 200], [400, 40], [560, 40], [560, 280], [840, 280]],
  [[240, 440], [240, 280], [480, 280], [480, 120], [720, 120], [720, 440]],
  [[640, -40], [640, 200], [840, 200]],
  [[320, 440], [320, 360], [640, 360], [640, 440]],
];

export function FlagTracks({ className = "" }: { className?: string }) {
  const segs = TRACKS.flatMap((t, i) => trackSegments(t, 40, i * 2));
  return (
    <svg viewBox="0 0 800 400" className={className} aria-hidden="true" preserveAspectRatio="xMaxYMax meet">
      {segs.map((s, i) => (
        <path key={i} d={s.d} stroke={s.color} strokeWidth={30} fill="none" strokeLinecap="butt" />
      ))}
    </svg>
  );
}

/** Gold circle, red square and a triangle balanced on a bar. */
export function BauhausShapes({ className = "", onDark = false }: { className?: string; onDark?: boolean }) {
  const ink = onDark ? "#f5f2ea" : "var(--black)";
  return (
    <svg viewBox="0 0 240 180" className={className} aria-hidden="true">
      <circle cx="78" cy="64" r="52" fill="var(--gold)" />
      <rect x="128" y="28" width="76" height="76" fill="var(--red)" />
      <rect x="0" y="124" width="240" height="8" fill={ink} />
      <polygon points="120,92 162,180 78,180" fill={ink} />
    </svg>
  );
}
