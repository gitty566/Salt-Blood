// Hand-placed district positions for each city map (viewBox 0 0 100 70), plus a little
// geography so the four cities don't look alike. Districts are drawn as seeded blobs.

export const MAPS = {
  marrow: {
    pos: { uptown: [27, 18], garden: [54, 15], quarter: [58, 36], docks: [35, 41], sixsaints: [82, 44], bayou: [52, 60], belvallon: [14, 48] },
    // the river bends along the south; bayou water to the southeast
    water: "M0 30 C10 34 18 30 24 33 C32 37 40 52 48 50 C58 47 66 52 74 60 C80 66 90 64 100 66 L100 70 L0 70 Z",
    waterLabel: [8, 66, "the river"],
  },
  greywater: {
    pos: { northfield: [40, 9], exchange: [46, 27], lakeshore: [76, 20], loop: [62, 41], undertown: [40, 48], southside: [28, 62], campus: [14, 33] },
    water: "M88 0 L100 0 L100 70 L84 70 C86 56 82 46 86 34 C90 22 84 12 88 0 Z",
    waterLabel: [92, 40, "the lake"],
  },
  ashgrove: {
    pos: { estates: [25, 16], school: [50, 13], preserve: [18, 46], square: [60, 35], bridge: [42, 58], eastside: [80, 48] },
    water: "M30 70 C34 62 40 60 44 56 C50 50 56 52 62 60 C66 64 70 66 72 70 Z",
    waterLabel: [52, 67, "the falls"],
    woods: [[12, 40, 12], [18, 56, 9], [8, 30, 7]],
  },
  carrow: {
    pos: { elevators: [36, 12], strip: [62, 18], salvage: [20, 30], main: [45, 38], crossroads: [83, 44], woods: [56, 58], bunker: [28, 62] },
    water: "M0 52 C12 50 24 56 36 54 C46 52 52 62 62 66 C70 69 80 68 88 70 L0 70 Z",
    waterLabel: [10, 60, "Cottonwood River"],
    roads: ["M0 20 L100 22", "M45 0 L46 70"],
  },
};

// deterministic blob outline around (x,y)
function hash(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
export function blob(id, x, y, r = 10) {
  let h = hash(id);
  const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) / 4294967296);
  const n = 9, pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (0.78 + rnd() * 0.4);
    pts.push([x + Math.cos(a) * rr * 1.25, y + Math.sin(a) * rr * 0.9]);
  }
  // smooth closed curve through the points (Catmull-Rom → cubic Bézier)
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + "Z";
}
