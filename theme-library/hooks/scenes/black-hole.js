// Vector art on a 1600x900 canvas.
// Pure SVG + CSS animation: no script, nothing loaded.

const W = 1600
const H = 900
const CX = 640
const CY = 450
const HOLE = 112

function rng(seed) {
  let s = seed >>> 0

  return () => {
    s = (s * 1664525 + 1013904223) >>> 0

    return s / 4294967296
  }
}

function svg(defs, css, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs><style>${css}</style>${body}</svg>`
}

function rgrad(id, color, inner = 0.7) {
  return `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${inner}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`
}

const r1 = n => Math.round(n * 10) / 10

function stars(r) {
  let still = ''
  let blink = ''

  for (let i = 0; i < 190; i++) {
    const x = r1(r() * W)
    const y = r1(r() * H)
    const s = r1(0.6 + r() * 1.3)
    const c = r() < 0.2 ? '#ffd9b0' : r() < 0.4 ? '#cfe0ff' : '#ffffff'

    if (i % 5 === 0) blink += `<circle class="tw" style="--d:${r1(2.5 + r() * 4)}s;--l:${r1(-r() * 6)}s" cx="${x}" cy="${y}" r="${s}" fill="${c}"/>`
    else still += `<circle cx="${x}" cy="${y}" r="${s}" fill="${c}" opacity="${r1(0.35 + r() * 0.5)}"/>`
  }

  return `<g class="drift">${still}</g>${blink}`
}

// Half of the tilted disc's ring: the back half goes behind the hole, the front half in front of it.
const arc = (rx, ry, front) => `M${CX - rx} ${CY}A${rx} ${ry} 0 0 ${front ? 0 : 1} ${CX + rx} ${CY}`

function disc(front) {
  let glow = ''
  let streaks = ''
  const rings = 6

  for (let k = 0; k < rings; k++) {
    const rx = 185 + k * 50
    const ry = rx * 0.2
    const w = 46 - k * 4

    glow += `<path d="${arc(rx, ry, front)}" fill="none" stroke="url(#disc)" stroke-width="${w}" opacity="${r1(0.55 - k * 0.05)}"/>`
    streaks += `<path class="spin${k % 2}" style="--d:${r1(5 + k * 1.1)}s" d="${arc(rx, ry, front)}" fill="none" stroke="#fff6df" stroke-width="${r1(3 - k * 0.2)}" stroke-linecap="round" stroke-dasharray="26 120 8 70" opacity=".55"/>`
  }

  return glow + streaks
}

// A bright star with four spikes.
function bigStar(x, y, k, color) {
  return `<g class="tw" style="--d:${r1(3 + k)}s;--l:${r1(-k * 2)}s"><circle cx="${x}" cy="${y}" r="${r1(14 * k)}" fill="url(#sglow)"/><circle cx="${x}" cy="${y}" r="${r1(2.4 * k)}" fill="${color}"/><path d="M${x - 26 * k} ${y}H${x + 26 * k}M${x} ${y - 26 * k}V${y + 26 * k}" stroke="${color}" stroke-width="1.4" opacity=".8"/></g>`
}

function farGalaxy(x, y, rot, k) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(1 .4)"><ellipse rx="${34 * k}" ry="${34 * k}" fill="url(#gal)"/><circle r="${4 * k}" fill="#ffe9c0"/></g>`
}

function extras(r) {
  let galaxies = ''

  for (const [x, y, rot, k] of [[1330, 640, -30, 1.3], [200, 180, 20, 1], [1180, 120, 40, 0.8], [140, 700, -10, 1.1]]) galaxies += farGalaxy(x, y, rot, k)

  return (
    `<g class="cloud"><ellipse cx="1280" cy="260" rx="420" ry="200" fill="url(#neb1)"/><ellipse cx="260" cy="760" rx="440" ry="190" fill="url(#neb2)"/></g>` +
    `<g class="cloud2"><ellipse cx="1360" cy="720" rx="360" ry="180" fill="url(#neb3)"/><ellipse cx="300" cy="150" rx="360" ry="170" fill="url(#neb1)"/></g>` +
    galaxies +
    bigStar(1010, 90, 1.2, '#fff') + bigStar(150, 420, 0.9, '#cfe0ff') + bigStar(1450, 520, 1, '#ffe2c0') + bigStar(930, 800, 0.8, '#fff') + bigStar(70, 90, 0.7, '#ffd9b0')
  )
}

// A star being pulled apart: a stream of hot gas curling into the hole.
function stream() {
  const d = `M1320 130C1150 130 930 250 ${CX + 70} ${CY - 36}`

  return (
    `<path d="${d}" fill="none" stroke="url(#strm)" stroke-width="30" stroke-linecap="round" opacity=".25"/>` +
    `<path d="${d}" fill="none" stroke="url(#strm)" stroke-width="9" stroke-linecap="round" opacity=".7"/>` +
    `<path class="flow" d="${d}" fill="none" stroke="#fff3d0" stroke-width="3" stroke-linecap="round" stroke-dasharray="3 22" opacity=".9"/>` +
    `<ellipse cx="1320" cy="130" rx="44" ry="26" transform="rotate(-8 1320 130)" fill="url(#doomed)"/>`
  )
}

function jets() {
  return `<g class="jet"><path d="M${CX - 22} ${CY - 60}L${CX} ${CY - 440}L${CX + 22} ${CY - 60}Z" fill="url(#jetg)"/><path d="M${CX - 22} ${CY + 60}L${CX} ${CY + 440}L${CX + 22} ${CY + 60}Z" fill="url(#jetg2)"/></g>`
}

export function buildScene() {
  const r = rng(211)

  const defs =
    `<radialGradient id="bg" cx="0.4" cy="0.5" r="0.9"><stop offset="0" stop-color="#1a1018"/><stop offset=".5" stop-color="#0a0a14"/><stop offset="1" stop-color="#04040a"/></radialGradient>` +
    `<linearGradient id="disc" gradientUnits="userSpaceOnUse" x1="${CX - 440}" y1="0" x2="${CX + 440}" y2="0"><stop offset="0" stop-color="#fff0c4"/><stop offset=".35" stop-color="#ffa13a"/><stop offset=".7" stop-color="#d4501a" stop-opacity=".8"/><stop offset="1" stop-color="#7a2208" stop-opacity=".55"/></linearGradient>` +
    `<linearGradient id="lens" gradientUnits="userSpaceOnUse" x1="${CX - 190}" y1="0" x2="${CX + 190}" y2="0"><stop offset="0" stop-color="#ffe9b8"/><stop offset=".5" stop-color="#ff9a3c"/><stop offset="1" stop-color="#b8420f"/></linearGradient>` +
    rgrad('halo', '#ff8a2a', 0.5) + rgrad('neb1', '#6a3aa0', 0.34) + rgrad('neb2', '#1f7f8f', 0.28) + rgrad('neb3', '#a03030', 0.24) + rgrad('sglow', '#cfe0ff', 0.7) + rgrad('gal', '#b8c8ff', 0.55) + rgrad('doomed', '#ffd9a0', 0.95) +
    `<linearGradient id="strm" gradientUnits="userSpaceOnUse" x1="1320" y1="130" x2="${CX + 70}" y2="${CY - 36}"><stop offset="0" stop-color="#ffd9a0"/><stop offset="1" stop-color="#ff7a2a" stop-opacity=".2"/></linearGradient>` +
    `<linearGradient id="jetg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#9fd0ff" stop-opacity=".3"/><stop offset="1" stop-color="#9fd0ff" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="jetg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd0ff" stop-opacity=".24"/><stop offset="1" stop-color="#9fd0ff" stop-opacity="0"/></linearGradient>` +
    `<radialGradient id="hole"><stop offset=".86" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`

  const classes = ['spin0', 'spin1', 'breathe', 'tw', 'drift', 'wob', 'cloud', 'cloud2', 'flow', 'jet']
  const css = `
.spin0{animation:spin 6s linear infinite;animation-duration:var(--d,6s)}
.spin1{animation:spin 6s linear infinite reverse;animation-duration:var(--d,6s)}
.breathe{animation:breathe 7s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}
.tw{animation:tw var(--d,4s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.drift{animation:drift 90s ease-in-out infinite alternate}
.wob{animation:wob 9s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}
.cloud{animation:cloud 60s ease-in-out infinite alternate}
.cloud2{animation:cloud 80s ease-in-out infinite alternate-reverse}
.flow{animation:flow 1.6s linear infinite}
.jet{animation:jet 6s ease-in-out infinite alternate}
@keyframes cloud{from{transform:translate(-22px,6px)}to{transform:translate(26px,-8px)}}
@keyframes flow{from{stroke-dashoffset:0}to{stroke-dashoffset:-25}}
@keyframes jet{from{opacity:.55}to{opacity:1}}
@keyframes spin{from{stroke-dashoffset:0}to{stroke-dashoffset:-224}}
@keyframes breathe{from{transform:scale(.94)}to{transform:scale(1.08)}}
@keyframes tw{from{opacity:.2}to{opacity:1}}
@keyframes drift{from{transform:translateX(-18px)}to{transform:translateX(24px)}}
@keyframes wob{from{transform:scale(1)}to{transform:scale(1.03,1.06)}}
@media (prefers-reduced-motion:reduce){${classes.map(c => '.' + c).join(',')}{animation:none}}
`

  const lens =
    // Light from the far side of the disc, bent over the top and under the bottom of the hole.
    `<g class="wob"><path d="M${CX - 150} ${CY - 54}A158 158 0 0 1 ${CX + 150} ${CY - 54}" fill="none" stroke="url(#lens)" stroke-width="30" opacity=".22"/>` +
    `<path d="M${CX - 150} ${CY - 54}A158 158 0 0 1 ${CX + 150} ${CY - 54}" fill="none" stroke="url(#lens)" stroke-width="7"/>` +
    `<path d="M${CX - 134} ${CY + 52}A140 140 0 0 0 ${CX + 134} ${CY + 52}" fill="none" stroke="url(#lens)" stroke-width="22" opacity=".16"/>` +
    `<path d="M${CX - 134} ${CY + 52}A140 140 0 0 0 ${CX + 134} ${CY + 52}" fill="none" stroke="url(#lens)" stroke-width="4" opacity=".75"/></g>`

  const body =
    `<rect width="${W}" height="${H}" fill="url(#bg)"/>` +
    extras(r) +
    stars(r) +
    jets() +
    stream() +
    `<g class="breathe"><circle cx="${CX}" cy="${CY}" r="360" fill="url(#halo)"/></g>` +
    `<g transform="rotate(-9 ${CX} ${CY})">` +
    disc(false) +
    lens +
    `<circle cx="${CX}" cy="${CY}" r="${HOLE + 2}" fill="#000"/><circle cx="${CX}" cy="${CY}" r="${HOLE + 8}" fill="none" stroke="#ffe3a8" stroke-width="3.5" opacity=".9"/><circle cx="${CX}" cy="${CY}" r="${HOLE + 14}" fill="none" stroke="#ff9a3c" stroke-width="12" opacity=".22"/>` +
    disc(true) +
    `</g>`

  return svg(defs, css, body)
}
