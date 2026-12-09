// Vector art on a 1600x900 canvas.
// Pure SVG + CSS animation: no script, nothing loaded.

const W = 1600
const H = 900
const CX = 700
const CY = 470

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

// A point on a logarithmic spiral arm.
const spiral = (r, arm) => {
  const a = Math.log(r / 36) * 2.35 + arm * (Math.PI / 2)

  return [r * Math.cos(a), r * Math.sin(a)]
}

function armPath(arm, shift = 0, from = 40, to = 400) {
  let d = ''

  for (let r = from; r <= to; r += 8) {
    const [x, y] = spiral(r, arm)
    const a = Math.atan2(y, x) + shift / (r / 100)

    d += `${d === '' ? 'M' : 'L'}${r1(r * Math.cos(a))} ${r1(r * Math.sin(a))}`
  }

  return d
}

function galaxy(r) {
  let layers = ''
  let dust = ''
  let dots = ''

  for (let arm = 0; arm < 4; arm++) {
    const major = arm % 2 === 0
    for (let band = 0; band < 6; band++) {
      const d = armPath(arm, 0, 40 + band * 62, 48 + (band + 1) * 62)
      const fade = 1 - band * 0.16

      layers += `<path d="${d}" fill="none" stroke="#5f7fe6" stroke-width="${major ? 80 : 50}" stroke-linecap="round" opacity="${r1((major ? 0.1 : 0.06) * fade)}"/>`
      layers += `<path d="${d}" fill="none" stroke="#8fb0ff" stroke-width="${major ? 30 : 18}" stroke-linecap="round" opacity="${r1((major ? 0.2 : 0.11) * fade)}"/>`
      layers += `<path d="${d}" fill="none" stroke="#dfe8ff" stroke-width="${major ? 7 : 3}" stroke-linecap="round" opacity="${r1((major ? 0.25 : 0.13) * fade)}"/>`
    }
    dust += `<path d="${armPath(arm, -0.07)}" fill="none" stroke="#050819" stroke-width="${major ? 12 : 8}" stroke-linecap="round" opacity=".4"/>`

    for (let i = 0; i < (major ? 280 : 140); i++) {
      const rad = 50 + Math.pow(r(), 0.8) * 350
      const [x, y] = spiral(rad, arm)
      const spread = 8 + rad * 0.1
      const warm = rad < 130 && r() < 0.6

      dots += `<circle cx="${r1(x + (r() - 0.5) * spread * 2)}" cy="${r1(y + (r() - 0.5) * spread * 2)}" r="${r1(0.7 + r() * 1.7)}" fill="${warm ? '#ffe2b0' : r() < 0.14 ? '#ff9ec8' : r() < 0.3 ? '#bcd0ff' : '#ffffff'}" opacity="${r1(0.5 + r() * 0.5)}"/>`
    }
  }

  return layers + dust + dots
}

function field(r) {
  let still = ''
  let blink = ''

  for (let i = 0; i < 170; i++) {
    const x = r1(r() * W)
    const y = r1(r() * H)
    const s = r1(0.6 + r() * 1.4)

    if (i % 5 === 0) blink += `<circle class="tw" style="--d:${r1(2.5 + r() * 4)}s;--l:${r1(-r() * 6)}s" cx="${x}" cy="${y}" r="${s}" fill="#fff"/>`
    else still += `<circle cx="${x}" cy="${y}" r="${s}" fill="#e8eeff" opacity="${r1(0.35 + r() * 0.5)}"/>`
  }

  return still + blink
}

function bigStar(x, y, k, color) {
  return `<g class="tw" style="--d:${r1(3 + k)}s;--l:${r1(-k * 2)}s"><circle cx="${x}" cy="${y}" r="${r1(14 * k)}" fill="url(#sglow)"/><circle cx="${x}" cy="${y}" r="${r1(2.4 * k)}" fill="${color}"/><path d="M${x - 26 * k} ${y}H${x + 26 * k}M${x} ${y - 26 * k}V${y + 26 * k}" stroke="${color}" stroke-width="1.4" opacity=".8"/></g>`
}

function farGalaxies(r) {
  let out = ''

  for (let i = 0; i < 11; i++) {
    const k = 0.5 + r() * 0.9

    out += `<g transform="translate(${r1(r() * W)} ${r1(r() * H)}) rotate(${r1(r() * 180)}) scale(1 ${r1(0.25 + r() * 0.5)})"><ellipse rx="${r1(30 * k)}" ry="${r1(30 * k)}" fill="url(#cgal)" opacity=".55"/><circle r="${r1(3.4 * k)}" fill="#fff0d0"/></g>`
  }

  return out
}

function extras(r) {
  return (
    // A faint band of the galaxy's own dust crossing the sky, and coloured gas clouds.
    `<g class="cloud"><ellipse cx="1120" cy="170" rx="520" ry="150" fill="url(#neb1)"/><ellipse cx="260" cy="760" rx="520" ry="190" fill="url(#neb2)"/></g>` +
    `<g class="cloud2"><ellipse cx="1400" cy="560" rx="380" ry="200" fill="url(#neb3)"/><ellipse cx="180" cy="230" rx="380" ry="180" fill="url(#neb2)"/></g>` +
    `<g transform="rotate(-32 800 450)"><rect x="-300" y="380" width="2200" height="150" fill="url(#band)"/></g>` +
    farGalaxies(r) +
    bigStar(1180, 70, 1.3, '#fff') + bigStar(120, 520, 1, '#cfe0ff') + bigStar(1500, 330, 0.9, '#ffe2c0') + bigStar(980, 840, 1.1, '#fff') + bigStar(70, 80, 0.8, '#cfe0ff') + bigStar(1530, 820, 0.8, '#ffd9b0')
  )
}

export function buildScene() {
  const r = rng(307)

  const defs =
    `<radialGradient id="bg" cx="0.45" cy="0.5" r="0.85"><stop offset="0" stop-color="#0f1740"/><stop offset=".6" stop-color="#070c24"/><stop offset="1" stop-color="#03060f"/></radialGradient>` +
    rgrad('core', '#ffd9a0', 0.95) +
    rgrad('coreouter', '#f0b070', 0.35) +
    rgrad('cgal', '#b8c8ff', 0.7) + rgrad('neb1', '#6a4ac0', 0.3) + rgrad('neb2', '#2a8fa8', 0.24) + rgrad('neb3', '#b0407a', 0.22) + rgrad('sglow', '#cfe0ff', 0.7) +
    `<linearGradient id="band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fb4ff" stop-opacity="0"/><stop offset=".5" stop-color="#9fb4ff" stop-opacity=".1"/><stop offset="1" stop-color="#9fb4ff" stop-opacity="0"/></linearGradient>`

  const classes = ['turn', 'tw', 'breathe', 'shoot', 'cloud', 'cloud2']
  const css = `
.turn{animation:turn 300s linear infinite}
.tw{animation:tw var(--d,4s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.breathe{animation:breathe 8s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}
.shoot{animation:shoot 19s linear infinite;animation-delay:var(--l,0s)}
.cloud{animation:cloud 70s ease-in-out infinite alternate}
.cloud2{animation:cloud 90s ease-in-out infinite alternate-reverse}
@keyframes cloud{from{transform:translate(-24px,6px)}to{transform:translate(28px,-8px)}}
@keyframes turn{from{transform:rotate(0)}to{transform:rotate(360deg)}}
@keyframes tw{from{opacity:.2}to{opacity:1}}
@keyframes breathe{from{transform:scale(.95)}to{transform:scale(1.06)}}
@keyframes shoot{0%{transform:translate(0,0);opacity:0}2%{opacity:1}9%{transform:translate(-330px,170px);opacity:0}100%{transform:translate(-330px,170px);opacity:0}}
@media (prefers-reduced-motion:reduce){${classes.map(c => '.' + c).join(',')}{animation:none}}
`

  const body =
    `<rect width="${W}" height="${H}" fill="url(#bg)"/>` +
    extras(r) +
    field(r) +
    `<g transform="translate(1290 740) rotate(-28) scale(1 .38)"><circle r="120" fill="url(#cgal)" opacity=".5"/><circle r="40" fill="#fff0d0" opacity=".7"/></g>` +
    `<g transform="translate(${CX} ${CY}) rotate(-24) scale(1 .62)"><g class="turn">${galaxy(r)}</g>` +
    `<g class="breathe"><circle r="170" fill="url(#coreouter)"/><circle r="84" fill="url(#core)"/></g><circle r="22" fill="#fff6e4"/></g>` +
    `<g class="shoot" style="--l:-4s"><path d="M1380 120L1440 90" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></g>`

  return svg(defs, css, body)
}
