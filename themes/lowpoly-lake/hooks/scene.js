// Lowpoly Lake: an original twilight in faceted low-poly style. A jittered
// triangle mesh makes a violet sky, two ridges of mountains lit from the left,
// a moon and a lake that mirrors them, with facets that shimmer on the water.
// Vector art on a 1600x900 canvas, flat-shaded triangles only.
// Pure SVG + CSS animation: no script, nothing loaded.

const W = 1600
const H = 900
const COLS = 32
const ROWS = 18
const HORIZON = 560

function rng(seed) {
  let s = seed >>> 0

  return () => {
    s = (s * 1664525 + 1013904223) >>> 0

    return s / 4294967296
  }
}

const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]
const mix = (a, b, t) => {
  const A = hex(a)
  const B = hex(b)
  const k = Math.max(0, Math.min(1, t))

  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('')
}

const far = x => 360 + 90 * Math.sin(x / 250 + 1) + 50 * Math.sin(x / 105 + 2)
const near = x => 470 + 70 * Math.sin(x / 190 + 4) + 40 * Math.sin(x / 80)

const CSS = `
.a{animation:sh 4.2s ease-in-out infinite alternate}
.b{animation:sh 6.1s ease-in-out infinite alternate-reverse}
.c{animation:sh 5.3s ease-in-out infinite alternate}
.tw{animation:tw 4s ease-in-out infinite alternate}
@keyframes sh{from{opacity:.72}to{opacity:1}}
@keyframes tw{from{opacity:.25}to{opacity:1}}
@media (prefers-reduced-motion:reduce){.a,.b,.c,.tw{animation:none}}
`

export function buildScene() {
  const rand = rng(88)
  const cw = W / COLS
  const ch = H / ROWS
  const pts = []

  for (let j = 0; j <= ROWS; j++) {
    pts[j] = []
    for (let i = 0; i <= COLS; i++) {
      const jx = i === 0 || i === COLS ? 0 : (rand() - 0.5) * cw * 0.7
      const jy = j === 0 || j === ROWS ? 0 : (rand() - 0.5) * ch * 0.7

      pts[j][i] = [Math.round(i * cw + jx), Math.round(j * ch + jy)]
    }
  }

  const color = (cx, cy, k) => {
    const n = (rand() - 0.5) * 0.14
    const lit = (k ? 0.62 : 0.4) + n

    if (cy > HORIZON) {
      // the lake mirrors the sky above, darker, with a shimmer of facets
      const t = (cy - HORIZON) / (H - HORIZON)

      return mix('#6a4a82', '#161432', t + n)
    }
    if (cy > near(cx)) {
      return mix('#241c44', '#4a3a74', lit - 0.2 + (cy - near(cx)) / 600)
    }
    if (cy > far(cx)) {
      return mix('#4a3a78', '#a77aa0', lit + (cy - far(cx)) / 500)
    }

    return mix('#1f1a48', '#e58a96', Math.pow(cy / HORIZON, 1.5) + n)
  }

  let tris = ''

  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) {
      const a = pts[j][i]
      const b = pts[j][i + 1]
      const c = pts[j + 1][i]
      const d = pts[j + 1][i + 1]
      const flip = (i + j) % 2 === 0
      const t1 = flip ? [a, b, c] : [a, b, d]
      const t2 = flip ? [b, d, c] : [a, d, c]

      for (const [n, t] of [[1, t1], [0, t2]]) {
        const cx = (t[0][0] + t[1][0] + t[2][0]) / 3
        const cy = (t[0][1] + t[1][1] + t[2][1]) / 3
        const lake = cy > HORIZON
        const cls = lake ? ['a', 'b', 'c', ''][(i * 3 + j * 5 + n) % 4] : ''

        tris += `<polygon${cls ? ` class="${cls}"` : ''} points="${t.map(p => p.join(',')).join(' ')}" fill="${color(cx, cy, n)}"/>`
      }
    }
  }

  // The moon: a faceted octagon with a pale halo of triangles.
  const mx = 1180
  const my = 190
  let moon = ''

  for (let k = 0; k < 8; k++) {
    const a0 = (k / 8) * 6.2832
    const a1 = ((k + 1) / 8) * 6.2832

    moon += `<polygon points="${mx},${my} ${Math.round(mx + 62 * Math.cos(a0))},${Math.round(my + 62 * Math.sin(a0))} ${Math.round(mx + 62 * Math.cos(a1))},${Math.round(my + 62 * Math.sin(a1))}" fill="${k % 2 ? '#fbe7d0' : '#f6d9c0'}"/>`
  }

  // A few stars.
  let stars = ''

  for (let i = 0; i < 26; i++) {
    const x = Math.round(rand() * W)
    const y = Math.round(rand() * 280)

    stars += `<polygon class="tw" points="${x},${y - 5} ${x + 3},${y} ${x},${y + 5} ${x - 3},${y}" fill="#f3e6f5" style="animation-delay:${(-rand() * 4).toFixed(1)}s"/>`
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges"><style>${CSS}</style><rect width="${W}" height="${H}" fill="#1f1a48"/>${tris}${stars}${moon}</svg>`
}
