// Stitch Cottage: an original cross-stitch sampler. A cottage with a red roof,
// a round tree, green hills, a sun with rays and a flower border, every shape
// made of X stitches on cream linen, with smoke curling from the chimney.
// Vector art on a 1600x900 canvas, a grid of 20 px stitches.
// Pure SVG + CSS animation: no script, nothing loaded.

const W = 1600
const H = 900
const C = 20
const GW = 80
const GH = 45

const PAL = {
  red: '#b8392c',
  roof: '#a8322a',
  wall: '#d9b27c',
  door: '#7a4a2c',
  glass: '#6fa8d8',
  green: '#4f8a4a',
  green2: '#6aa35a',
  green3: '#3c6f3c',
  trunk: '#7a5232',
  sun: '#f2b83a',
  ray: '#e98f2a',
  cloud: '#8fb8dc',
  pink: '#e07a9a',
  white: '#fbf6ea',
  yellow: '#f0c94a',
  path: '#c8b48a',
  bird: '#3a3a4a',
  navy: '#2f4a78'
}

const CSS = `
.sm1{animation:sm 2.4s steps(1,end) infinite}
.sm2{animation:sm 2.4s steps(1,end) infinite;animation-delay:-.8s}
.sm3{animation:sm 2.4s steps(1,end) infinite;animation-delay:-1.6s}
.rs{animation:rs 3s steps(1,end) infinite}
.fw{animation:fw 5s steps(1,end) infinite}
@keyframes sm{0%{opacity:1}33%{opacity:0}100%{opacity:0}}
@keyframes rs{0%{opacity:1}50%{opacity:.3}}
@keyframes fw{0%{opacity:1}50%{opacity:0}}
@media (prefers-reduced-motion:reduce){.sm1,.sm2,.sm3,.rs,.fw{animation:none}.sm2,.sm3{opacity:0}}
`

export function buildScene() {
  const g = Array.from({ length: GH }, () => Array(GW).fill(null))
  const put = (x, y, c) => {
    if (x >= 0 && x < GW && y >= 0 && y < GH) {
      g[y][x] = c
    }
  }
  const rect = (x0, y0, x1, y1, c) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, c)
  }
  const disc = (cx, cy, r, c) => {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.4) put(cx + x, cy + y, c)
  }

  // Border: a navy ring with a dotted line inside it.
  for (let x = 0; x < GW; x++) {
    for (const y of [0, GH - 1]) put(x, y, PAL.navy)
    for (const y of [2, GH - 3]) if (x % 2 === 0 && x > 1 && x < GW - 2) put(x, y, PAL.red)
  }
  for (let y = 0; y < GH; y++) {
    for (const x of [0, GW - 1]) put(x, y, PAL.navy)
    for (const x of [2, GW - 3]) if (y % 2 === 0 && y > 1 && y < GH - 2) put(x, y, PAL.red)
  }

  // Sun with rays, clouds and a bird.
  disc(62, 11, 4, PAL.sun)
  for (const [dx, dy] of [[0, -8], [0, 8], [-8, 0], [8, 0], [-6, -6], [6, -6], [-6, 6], [6, 6]]) {
    put(62 + dx, 11 + dy, PAL.ray)
    put(62 + Math.sign(dx) * (Math.abs(dx) - 1), 11 + Math.sign(dy) * (Math.abs(dy) - 1), PAL.ray)
  }
  for (const [cx, cy] of [[16, 9], [38, 13]]) {
    rect(cx - 4, cy, cx + 4, cy + 1, PAL.cloud)
    rect(cx - 2, cy - 1, cx + 2, cy - 1, PAL.cloud)
  }
  for (const [x, y] of [[26, 18], [27, 19], [28, 18], [30, 17], [31, 18], [32, 17]]) put(x, y, PAL.bird)

  // Hills in three greens.
  for (let x = 3; x < GW - 3; x++) {
    const h1 = 29 + Math.round(2.2 * Math.sin(x / 6))
    const h2 = 33 + Math.round(1.8 * Math.sin(x / 5 + 2))

    for (let y = h1; y <= GH - 4; y++) put(x, y, y < h2 ? PAL.green2 : PAL.green)
  }

  // The tree, left of the cottage.
  rect(15, 27, 16, 33, PAL.trunk)
  disc(15, 23, 5, PAL.green3)
  put(13, 22, PAL.red)
  put(17, 24, PAL.red)
  put(15, 20, PAL.red)

  // The cottage: walls, roof, chimney, door and window.
  rect(32, 27, 46, 34, PAL.wall)
  for (let r = 0; r <= 6; r++) rect(30 + r, 26 - r, 48 - r, 26 - r, PAL.roof)
  rect(42, 17, 43, 24, PAL.wall)
  rect(36, 30, 37, 34, PAL.door)
  rect(41, 29, 43, 31, PAL.glass)
  rect(40, 28, 44, 28, PAL.white)

  // A path and a fence.
  for (let y = 35; y <= 40; y++) rect(35 - (y - 35), y, 38 + (y - 35), y, PAL.path)
  for (let x = 52; x < 70; x += 3) {
    rect(x, 31, x, 34, PAL.white)
  }
  rect(52, 32, 69, 32, PAL.white)

  // A row of flowers along the bottom.
  for (let x = 5; x < GW - 5; x += 4) {
    const k = (x / 4) % 3
    const c = k === 0 ? PAL.pink : k === 1 ? PAL.yellow : PAL.white

    put(x, 38, c)
    put(x - 1, 39, c)
    put(x + 1, 39, c)
    put(x, 40, c)
    put(x, 39, PAL.sun)
    put(x, 41, PAL.green3)
  }

  // Group the stitches by color, as one path each.
  const stitch = (x, y) => `M${x * C + 3} ${y * C + 3}l14 14M${x * C + 17} ${y * C + 3}l-14 14`
  const byColor = {}

  for (let y = 0; y < GH; y++) {
    for (let x = 0; x < GW; x++) {
      if (g[y][x]) {
        ;(byColor[g[y][x]] ||= []).push(stitch(x, y))
      }
    }
  }

  let out =
    '<defs><pattern id="lin" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#efe6d2"/><path d="M0 .5H10M.5 0V10" stroke="#d8ccb2" stroke-width="1"/></pattern></defs>' +
    `<rect width="${W}" height="${H}" fill="url(#lin)"/>`

  for (const [c, parts] of Object.entries(byColor)) {
    out += `<path d="${parts.join('')}" stroke="${c}" stroke-width="5" stroke-linecap="round" fill="none"/>`
  }

  // Smoke from the chimney in three frames, a little sun pulse, and blinking blooms.
  const sm = (cls, x, y) => `<g class="${cls}" stroke="#a8a8b4" stroke-width="5" stroke-linecap="round" fill="none"><path d="${stitch(x, y)}"/></g>`

  out += sm('sm1', 42, 15) + sm('sm2', 43, 13) + sm('sm3', 42, 11)
  out += `<g class="rs" stroke="${PAL.ray}" stroke-width="5" stroke-linecap="round" fill="none"><path d="${stitch(58, 11)}${stitch(66, 11)}${stitch(62, 7)}${stitch(62, 15)}"/></g>`
  out += `<g class="fw" stroke="${PAL.red}" stroke-width="5" stroke-linecap="round" fill="none"><path d="${stitch(9, 38)}${stitch(29, 38)}${stitch(49, 38)}${stitch(69, 38)}"/></g>`

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><style>${CSS}</style>${out}</svg>`
}
