// Vector art on a 1600x900 canvas.
// Pure SVG + CSS animation: no script, nothing loaded.

const W = 1600
const H = 900

const P = {
  paper: '#f1e4c4', ink: '#2c3a3c',
  sky: ['#f6d9a0', '#f2bd7c', '#ec9f66'],
  sun: '#df4f35', sunHi: '#f6a24a',
  far: ['#6f9bab', '#9cc0c4'], mid: ['#3d7585', '#5e97a3'], near: ['#23505d', '#2f6672'],
  snow: '#f7efd9',
  lake: ['#4a8fa8', '#2f6f8c'], lakeLine: '#cfe7e4',
  pine: ['#1d4a34', '#256040'], shore: '#d9a05a', trunk: '#4a2f22',
  cloud: '#fbf1d6',
}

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

const r1 = n => Math.round(n * 10) / 10

// A flat peak: a light face on the left, a dark face on the right, and an optional snow cap.
function peak(x, top, baseY, halfW, [light, dark], cap) {
  const lean = halfW * 0.08
  const mx = x + lean
  let out = `<path d="M${x - halfW} ${baseY}L${x} ${top}L${mx} ${top + (baseY - top) * 0.34}L${mx - halfW * 0.18} ${baseY}Z" fill="${light}"/>`

  out += `<path d="M${x} ${top}L${x + halfW} ${baseY}H${mx - halfW * 0.18}L${mx} ${top + (baseY - top) * 0.34}Z" fill="${dark}"/>`
  if (cap) {
    const h = (baseY - top) * cap

    out += `<path d="M${x - halfW * cap} ${top + h}L${x} ${top}L${x + halfW * cap} ${top + h}L${x + halfW * cap * 0.45} ${top + h * 0.78}L${x + halfW * cap * 0.05} ${top + h * 0.98}L${x - halfW * cap * 0.4} ${top + h * 0.8}Z" fill="${P.snow}"/>`
  }

  return out
}

function pine(x, base, s) {
  let out = `<rect x="${x - 6 * s}" y="${base - 22 * s}" width="${12 * s}" height="${22 * s}" fill="${P.trunk}"/>`

  for (let i = 0; i < 4; i++) {
    const y = base - 16 * s - i * 46 * s
    const w = (62 - i * 11) * s

    out += `<path d="M${x - w} ${y}L${x} ${y - 66 * s}L${x + w} ${y}Z" fill="${P.pine[i % 2]}"/>`
  }

  return out
}

function lakeRipples(r) {
  let out = ''

  for (let i = 0; i < 26; i++) {
    const y = 604 + i * 6.2 + r() * 3
    const x = r() * 1500 + 40
    const w = 40 + (y - 600) * 0.9 * (0.4 + r())

    out += `<rect class="rip" style="--d:${r1(3 + r() * 4)}s;--l:${r1(-r() * 6)}s;--x:${r1(8 + r() * 22)}px" x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(2 + (y - 600) / 60)}" rx="1.5" fill="${P.lakeLine}"/>`
  }

  return out
}

function grain(r) {
  let out = ''

  for (let i = 0; i < 260; i++) {
    out += `<circle cx="${r1(r() * W)}" cy="${r1(r() * H)}" r="${r1(0.6 + r() * 1.2)}"/>`
  }

  return `<g fill="#6b4a22" opacity=".1">${out}</g>`
}

function bird(dx, dy, l) {
  return `<g transform="translate(${dx} ${dy})"><g class="flap" style="--l:${l}s"><path d="M-16 0Q-8 -10 0 0Q8 -10 16 0" fill="none" stroke="${P.ink}" stroke-width="3.2" stroke-linecap="round"/></g></g>`
}

export function buildScene() {
  const r = rng(131)

  const defs = ''

  const classes = ['cloud', 'cloud2', 'breathe', 'rip', 'pass', 'flap']
  const css = `
.cloud{animation:cloud 70s ease-in-out infinite alternate}
.cloud2{animation:cloud 96s ease-in-out infinite alternate;animation-delay:-40s}
.breathe{animation:breathe 6s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}
.rip{animation:rip var(--d,4s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.pass{animation:pass 44s linear infinite}
.flap{animation:flap .8s ease-in-out infinite alternate;animation-delay:var(--l,0s);transform-box:fill-box;transform-origin:center}
@keyframes cloud{from{transform:translateX(-60px)}to{transform:translateX(90px)}}
@keyframes breathe{from{transform:scale(.96)}to{transform:scale(1.07)}}
@keyframes rip{from{transform:translateX(calc(var(--x,16px) * -1));opacity:.25}to{transform:translateX(var(--x,16px));opacity:.85}}
@keyframes pass{0%{transform:translate(-120px,40px);opacity:0}8%{opacity:1}50%{transform:translate(760px,-30px)}92%{opacity:1}100%{transform:translate(1740px,30px);opacity:0}}
@keyframes flap{from{transform:scaleY(1)}to{transform:scaleY(-.5)}}
@media (prefers-reduced-motion:reduce){${classes.map(c => '.' + c).join(',')}{animation:none}}
`

  const sky = `<rect y="0" width="${W}" height="250" fill="${P.sky[0]}"/><rect y="250" width="${W}" height="170" fill="${P.sky[1]}"/><rect y="420" width="${W}" height="200" fill="${P.sky[2]}"/>`

  const sun =
    `<g class="breathe"><circle cx="470" cy="420" r="170" fill="${P.sunHi}" opacity=".5"/></g>` +
    `<circle cx="470" cy="420" r="112" fill="${P.sun}"/>`

  const clouds =
    `<g class="cloud"><g fill="${P.cloud}"><rect x="170" y="150" width="300" height="34" rx="17"/><rect x="230" y="120" width="190" height="34" rx="17"/></g></g>` +
    `<g class="cloud2"><g fill="${P.cloud}"><rect x="860" y="210" width="280" height="30" rx="15"/><rect x="920" y="184" width="170" height="30" rx="15"/></g></g>` +
    `<g class="cloud"><g fill="${P.cloud}"><rect x="1230" y="130" width="240" height="28" rx="14"/></g></g>`

  const mountains =
    peak(250, 400, 640, 300, P.far, 0.24) +
    peak(1320, 370, 640, 340, P.far, 0.24) +
    peak(900, 230, 640, 480, P.mid, 0.32) +
    peak(520, 410, 640, 320, P.mid, 0.2) +
    peak(1180, 470, 640, 360, P.near, 0) +
    peak(160, 500, 640, 360, P.near, 0)

  const lake = `<rect y="600" width="${W}" height="300" fill="${P.lake[0]}"/><rect y="760" width="${W}" height="140" fill="${P.lake[1]}"/>`

  const shore =
    `<path d="M0 640Q220 626 440 668Q300 700 0 708Z" fill="${P.shore}"/><path d="M1600 636Q1400 624 1170 670Q1300 706 1600 712Z" fill="${P.shore}"/>` +
    pine(150, 676, 1.8) + pine(270, 664, 1.25) + pine(1440, 678, 1.9) + pine(1330, 664, 1.2) + pine(90, 690, 1.2)

  const frame =
    `<rect width="${W}" height="${H}" fill="none" stroke="${P.paper}" stroke-width="64"/>` +
    `<rect x="32" y="32" width="${W - 64}" height="${H - 64}" fill="none" stroke="${P.ink}" stroke-width="6"/>` +
    `<rect x="46" y="46" width="${W - 92}" height="${H - 92}" fill="none" stroke="${P.ink}" stroke-width="2"/>`

  const body =
    `<rect width="${W}" height="${H}" fill="${P.paper}"/>` +
    sky + sun + clouds + mountains + lake +
    `<g>${lakeRipples(r)}</g>` +
    shore +
    `<g class="pass">${bird(0, 260, 0)}${bird(44, 290, -0.3)}</g>` +
    grain(r) + frame

  return svg(defs, css, body)
}
