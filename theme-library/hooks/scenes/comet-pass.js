// Vector art on a 1600x900 canvas.
// Pure SVG + CSS animation: no script, nothing loaded.

const W = 1600
const H = 900
const PX = 420
const PY = 590
const PR = 170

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

  for (let i = 0; i < 180; i++) {
    const x = r1(r() * W)
    const y = r1(r() * H)
    const s = r1(0.6 + r() * 1.4)

    if (i % 5 === 0) blink += `<circle class="tw" style="--d:${r1(2.5 + r() * 4)}s;--l:${r1(-r() * 6)}s" cx="${x}" cy="${y}" r="${s}" fill="#fff"/>`
    else still += `<circle cx="${x}" cy="${y}" r="${s}" fill="${r() < 0.25 ? '#cfe8ff' : '#ffffff'}" opacity="${r1(0.35 + r() * 0.5)}"/>`
  }

  return `<g class="drift">${still}</g>${blink}`
}

// One half of a ring: the back half goes behind the planet, the front half in front.
const half = (rx, ry, front) => `M${PX - rx} ${PY}A${rx} ${ry} 0 0 ${front ? 0 : 1} ${PX + rx} ${PY}`

function rings(front) {
  let out = ''

  for (const [rx, w, c, o] of [[228, 14, '#e8f3fb', 0.75], [256, 22, '#bcd6ea', 0.6], [292, 10, '#e8f3fb', 0.55], [318, 16, '#9fbfd8', 0.4]]) {
    out += `<path d="${half(rx, rx * 0.2, front)}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`
  }

  return out
}

function planet() {
  let bands = ''

  for (const [dy, h, o] of [[-110, 22, 0.18], [-60, 30, 0.14], [-6, 20, 0.2], [50, 34, 0.15], [112, 24, 0.18]]) {
    bands += `<rect x="${PX - PR}" y="${PY + dy}" width="${PR * 2}" height="${h}" fill="#2a5a86" opacity="${o}"/>`
  }

  return (
    `<circle cx="${PX}" cy="${PY}" r="${PR}" fill="url(#world)"/>` +
    `<g clip-path="url(#disk)">${bands}<rect x="${PX - PR}" y="${PY - PR}" width="${PR * 2}" height="${PR * 2}" fill="url(#term)"/></g>` +
    `<circle cx="${PX}" cy="${PY}" r="${PR + 14}" fill="url(#atmo)"/>`
  )
}

function comet() {
  // Built with the head at the origin and the tails running to the right, then turned to point away from the way it travels.
  return (
    `<g transform="rotate(-21)">` +
    `<path d="M0 -9L820 -36L820 36L0 9Z" fill="url(#ion)"/>` +
    `<path d="M0 -4L760 -14L760 14L0 4Z" fill="url(#ioncore)"/>` +
    `<path d="M0 -14Q300 -30 560 60Q330 6 0 14Z" fill="url(#dusttail)"/>` +
    `<circle r="70" fill="url(#coma)"/><circle r="12" fill="#fff"/><circle r="6" fill="#fff" opacity=".9"/>` +
    `</g>`
  )
}

// Rocks of a faint belt that drift slowly sideways; they move back and forth, so nothing restarts in view.
function belt(r) {
  let out = ''

  for (let i = 0; i < 60; i++) {
    const x = 760 + r() * 760
    const y = 760 - (x - 760) * 0.34 + (r() - 0.5) * 90
    const k = 0.5 + r() * 1.6

    out += `<g class="rock" style="--d:${r1(30 + r() * 40)}s;--l:${r1(-r() * 40)}s;--x:${r1(8 + r() * 26)}px"><ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(3.4 * k)}" ry="${r1(2.4 * k)}" transform="rotate(${r1(r() * 180)} ${r1(x)} ${r1(y)})" fill="${r() < 0.5 ? '#8a94a6' : '#aeb8c8'}"/></g>`
  }

  return out
}

function bigStar(x, y, k, color) {
  return `<g class="tw" style="--d:${r1(3 + k)}s;--l:${r1(-k * 2)}s"><circle cx="${x}" cy="${y}" r="${r1(14 * k)}" fill="url(#sglow)"/><circle cx="${x}" cy="${y}" r="${r1(2.4 * k)}" fill="${color}"/><path d="M${x - 26 * k} ${y}H${x + 26 * k}M${x} ${y - 26 * k}V${y + 26 * k}" stroke="${color}" stroke-width="1.4" opacity=".8"/></g>`
}

// A small ship with a running light crossing the lower sky.
function ship() {
  return `<g transform="translate(-120 740)"><g class="ship"><path d="M-22 0L12 -6L28 0L12 6Z" fill="#c8d2e2"/><path d="M-22 0L-34 -6V6Z" fill="#7f8ba0"/><circle cx="22" cy="0" r="2.4" fill="#ff5a5a"/><circle cx="-34" cy="0" r="9" fill="url(#engine)"/></g></g>`
}

export function buildScene() {
  const r = rng(631)

  const defs =
    `<radialGradient id="bg" cx="0.35" cy="0.65" r="1"><stop offset="0" stop-color="#10213b"/><stop offset=".6" stop-color="#08111f"/><stop offset="1" stop-color="#030710"/></radialGradient>` +
    `<radialGradient id="world" cx="0.35" cy="0.3" r="0.9"><stop offset="0" stop-color="#d8eefa"/><stop offset=".5" stop-color="#8fbfe0"/><stop offset="1" stop-color="#2a5078"/></radialGradient>` +
    `<linearGradient id="term" x1="0.25" y1="0.1" x2="0.95" y2="0.9"><stop offset=".45" stop-color="#050b18" stop-opacity="0"/><stop offset="1" stop-color="#050b18" stop-opacity=".7"/></linearGradient>` +
    `<radialGradient id="night" cx="0.5" cy="0.5" r="0.5"><stop offset=".7" stop-color="#050b18" stop-opacity=".0"/><stop offset="1" stop-color="#050b18" stop-opacity=".55"/></radialGradient>` +
    `<radialGradient id="atmo"><stop offset=".88" stop-color="#9fd6ff" stop-opacity=".0"/><stop offset=".93" stop-color="#9fd6ff" stop-opacity=".35"/><stop offset="1" stop-color="#9fd6ff" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="ion" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7fd6ff" stop-opacity=".7"/><stop offset="1" stop-color="#3a7fe0" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="ioncore" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e6f8ff" stop-opacity=".95"/><stop offset="1" stop-color="#9fe0ff" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="dusttail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe9c0" stop-opacity=".6"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></linearGradient>` +
    rgrad('coma', '#cfeeff', 0.9) + rgrad('sglow', '#cfe8ff', 0.7) + rgrad('neb1', '#3a5fc0', 0.3) + rgrad('neb2', '#4aa0b8', 0.22) + rgrad('neb3', '#7a4ab0', 0.22) + rgrad('engine', '#7fd6ff', 0.9) + rgrad('far', '#d8b890', 0.9) +
    `<clipPath id="disk"><circle cx="${PX}" cy="${PY}" r="${PR}"/></clipPath>`

  const classes = ['tw', 'drift', 'comet', 'px', 'py', 'rock', 'ship', 'cloud', 'cloud2', 'star1']
  const css = `
.tw{animation:tw var(--d,4s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.drift{animation:drift 100s ease-in-out infinite alternate}
.comet{animation:comet 70s linear -28s infinite}
.px{animation:px 21s cubic-bezier(.37,0,.63,1) -9s infinite alternate}
.py{animation:py 21s cubic-bezier(.37,0,.63,1) -5.25s infinite alternate}
.rock{animation:rock var(--d,40s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.ship{animation:ship 52s linear -10s infinite}
.cloud{animation:cloud 70s ease-in-out infinite alternate}
.cloud2{animation:cloud 90s ease-in-out infinite alternate-reverse}
.star1{animation:star1 23s linear -6s infinite}
@keyframes rock{from{transform:translateX(calc(var(--x) * -1))}to{transform:translateX(var(--x))}}
@keyframes ship{0%{transform:translate(0,0);opacity:0}6%{opacity:1}94%{opacity:1}100%{transform:translate(1900px,-330px);opacity:0}}
@keyframes cloud{from{transform:translate(-26px,6px)}to{transform:translate(30px,-8px)}}
@keyframes star1{0%{transform:translate(0,0);opacity:0}2%{opacity:1}9%{transform:translate(-300px,170px);opacity:0}100%{transform:translate(-300px,170px);opacity:0}}
@keyframes tw{from{opacity:.2}to{opacity:1}}
@keyframes drift{from{transform:translateX(-16px)}to{transform:translateX(22px)}}
@keyframes comet{0%{transform:translate(0,0);opacity:0}7%{opacity:1}93%{opacity:1}100%{transform:translate(-2000px,780px);opacity:0}}
@keyframes px{from{transform:translateX(-440px)}to{transform:translateX(440px)}}
@keyframes py{from{transform:translateY(-50px)}to{transform:translateY(50px)}}
@media (prefers-reduced-motion:reduce){${classes.map(c => '.' + c).join(',')}{animation:none}}
`

  const body =
    `<rect width="${W}" height="${H}" fill="url(#bg)"/>` +
    `<g class="cloud"><ellipse cx="1200" cy="250" rx="520" ry="210" fill="url(#neb1)"/><ellipse cx="300" cy="140" rx="460" ry="170" fill="url(#neb3)"/></g>` +
    `<g class="cloud2"><ellipse cx="1350" cy="760" rx="440" ry="190" fill="url(#neb2)"/><ellipse cx="760" cy="860" rx="500" ry="140" fill="url(#neb1)"/></g>` +
    stars(r) +
    bigStar(1010, 110, 1.3, '#fff') + bigStar(120, 190, 1, '#cfe0ff') + bigStar(1500, 470, 1, '#ffe2c0') + bigStar(760, 330, 0.9, '#fff') + bigStar(70, 880, 0.8, '#cfe0ff') +
    `<circle cx="1350" cy="640" r="46" fill="url(#far)"/><circle cx="1350" cy="640" r="15" fill="#e8c8a0"/><circle cx="1344" cy="636" r="15" fill="#000" opacity=".15"/>` +
    belt(r) +
    `<g transform="rotate(-16 ${PX} ${PY})">${rings(false)}</g>` +
    planet() +
    `<g transform="rotate(-16 ${PX} ${PY})">${rings(true)}</g>` +
    `<g transform="translate(${PX} 360)"><g class="px"><g class="py"><circle r="20" fill="#cfd6df"/><circle cx="-6" cy="-5" r="6" fill="#9aa4b2" opacity=".6"/><circle r="20" fill="url(#term)"/></g></g></g>` +
    `<g transform="translate(1760 120)"><g class="comet">${comet()}</g></g>` +
    ship() +
    `<g class="star1"><path d="M1280 70L1340 40" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></g>`

  return svg(defs, css, body)
}
