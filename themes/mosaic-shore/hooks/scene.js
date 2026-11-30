// Mosaic Shore: an original Roman-style tile mosaic. A golden sun with rays
// over scalloped blue waves, two fish, a navy border, every shape made of
// small square tesserae with dark grout between them, and a few tiles that glint.
// Vector art on a 1600x900 canvas, a grid of 20 px tiles.
// Pure SVG + CSS animation: no script, nothing loaded.

const W = 1600
const H = 900
const T = 20
const GW = 80
const GH = 45

function rng(seed) {
  let s = seed >>> 0

  return () => {
    s = (s * 1664525 + 1013904223) >>> 0

    return s / 4294967296
  }
}

// Each region has three shades; a tile takes one at random.
const SKY = [['#f6e6b8', '#f1dca4', '#f8ecc8'], ['#f3d9a0', '#eecf8e', '#f6dfae'], ['#efc88a', '#e9bd78', '#f2d098']]
const SUN = ['#f0b432', '#f4c04a', '#e9a626']
const RAY = ['#e47a2a', '#ea8a3a', '#dc6e22']
const SEA = [['#2f7fa6', '#3a8db4', '#2a7399'], ['#1f6590', '#2a739c', '#1a5a84']]
const FOAM = ['#e8f2f0', '#f4f9f6', '#dbe9e6']
const FISH = ['#c9582e', '#d4663a', '#bb4d27']
const NAVY = ['#223a60', '#2a4670', '#1b3052']
const CREAM = ['#f4ead0', '#efe2c2', '#f8f0dc']

const CSS = `
.gl{animation:gl 3.6s ease-in-out infinite alternate}
@keyframes gl{from{opacity:0}to{opacity:.9}}
@media (prefers-reduced-motion:reduce){.gl{animation:none;opacity:0}}
`

export function buildScene() {
  const rand = rng(14)
  const pick = a => a[Math.floor(rand() * a.length)]
  const cells = []
  const glints = []

  for (let y = 0; y < GH; y++) {
    for (let x = 0; x < GW; x++) {
      let set = null
      const sx = x - 40
      const sy = y - 15
      const d = Math.hypot(sx, sy)
      const ang = Math.atan2(sy, sx)

      if (x < 2 || y < 2 || x >= GW - 2 || y >= GH - 2) {
        set = (x + y) % 4 < 2 || x < 1 || y < 1 || x >= GW - 1 || y >= GH - 1 ? NAVY : CREAM
      } else if (y < 22) {
        set = SKY[Math.min(2, Math.floor((y - 2) / 7))]
        if (d < 6.5) {
          set = SUN
        } else if (d < 8) {
          set = RAY
        } else if (d < 13 && Math.floor(((ang + 3.1416) / 6.2832) * 24) % 2 === 0) {
          set = RAY
        }
      } else {
        const band = Math.floor((y - 22) / 6)
        const wave = Math.round(1.5 * Math.sin(x / 2.2 + band * 1.7))
        const row = (y - 22 + wave) % 6
        const sea = SEA[band % 2]

        set = row === 0 ? FOAM : sea
      }

      // Two fish swimming in the water.
      for (const [fx, fy, dir] of [[16, 35, 1], [62, 31, -1]]) {
        const ex = (x - fx) / 5.2
        const ey = (y - fy) / 2.6
        const tx = (x - (fx - dir * 6)) * dir

        if (ex * ex + ey * ey <= 1) {
          set = FISH
        } else if (tx >= -1 && tx <= 2 && Math.abs(y - fy) <= 2 - tx + 1) {
          set = FISH
        }
        if (x === fx + dir * 3 && y === fy - 1) {
          set = NAVY
        }
      }

      if (set) {
        const c = pick(set)

        cells.push([x, y, c])
        if (d < 9 && rand() < 0.12 && glints.length < 40) {
          glints.push([x, y])
        }
      }
    }
  }

  const byColor = {}

  for (const [x, y, c] of cells) {
    const ox = Math.round((rand() - 0.5) * 2)
    const oy = Math.round((rand() - 0.5) * 2)

    ;(byColor[c] ||= []).push(`M${x * T + 4 + ox} ${y * T + 4 + oy}h11v11h-11z`)
  }

  let out = `<rect width="${W}" height="${H}" fill="#3a2f28"/>`

  for (const [c, parts] of Object.entries(byColor)) {
    out += `<path d="${parts.join('')}" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`
  }
  for (const [x, y] of glints) {
    out += `<rect class="gl" x="${x * T + 5}" y="${y * T + 5}" width="10" height="10" fill="#fff8e0" style="animation-delay:${(-rand() * 3.6).toFixed(1)}s;animation-duration:${(2.4 + rand() * 3).toFixed(1)}s"/>`
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" shape-rendering="geometricPrecision"><style>${CSS}</style>${out}</svg>`
}
