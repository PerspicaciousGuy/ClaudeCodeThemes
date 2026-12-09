// Vector art on a 1600x900 canvas.
// Pure SVG + CSS animation: no script, nothing loaded.

const W = 1600
const H = 900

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

  for (let i = 0; i < 210; i++) {
    const x = r1(r() * W)
    const y = r1(r() * 640)
    const s = r1(0.6 + r() * 1.5)

    if (i % 6 === 0) blink += `<circle class="tw" style="--d:${r1(2.5 + r() * 4)}s;--l:${r1(-r() * 6)}s" cx="${x}" cy="${y}" r="${s}" fill="#fff"/>`
    else still += `<circle cx="${x}" cy="${y}" r="${s}" fill="${r() < 0.3 ? '#ffd2e4' : '#e2ecff'}" opacity="${r1(0.35 + r() * 0.5)}"/>`
  }

  return still + blink
}

// A tall pillar of dust: a profile that narrows toward a rounded, lumpy tip.
function pillar(x, w, h, r, id) {
  const top = H + 20 - h
  const left = []
  const right = []

  for (let i = 0; i <= 60; i++) {
    const t = i / 60
    const y = H + 20 - t * h
    const half = (w / 2) * (0.62 + 0.38 * (1 - t)) * Math.sqrt(Math.max(0, 1 - Math.pow(t, 8))) * (1 + Math.sin(t * 17 + id) * 0.07) + Math.sin(t * 43 + id * 3) * 9 + Math.sin(t * 9 + id) * 14 + (r() - 0.5) * 12

    left.push(`${r1(x - half)} ${r1(y)}`)
    right.push(`${r1(x + half * 0.92)} ${r1(y)}`)
  }

  const outline = `M${left.join('L')}L${right.reverse().join('L')}Z`
  const rim = `M${right[right.length - 1]}L${right.slice().reverse().slice(0, 52).join('L')}`

  return (
    `<path d="${outline}" fill="url(#dust)"/>` +
    `<path d="${outline}" fill="url(#dustlit)" opacity=".85"/>` +
    `<path d="${rim}" fill="none" stroke="#ffb27a" stroke-width="3" opacity=".55" stroke-linejoin="round"/>` +
    `<g class="flick" style="--d:${r1(2.2 + r() * 2)}s;--l:${r1(-r() * 3)}s"><circle cx="${r1(x + (r() - 0.4) * 30)}" cy="${top + 28}" r="30" fill="url(#newstar)"/><circle cx="${r1(x + 6)}" cy="${top + 30}" r="3.2" fill="#fff"/><path d="M${x - 22} ${top + 30}H${x + 34}M${x + 6} ${top + 8}V${top + 52}" stroke="#fff" stroke-width="1.4" opacity=".8"/></g>`
  )
}

function wisps(r) {
  let out = ''

  for (let i = 0; i < 5; i++) {
    out += `<ellipse class="wisp" style="--d:${r1(60 + r() * 40)}s;--l:${r1(-r() * 80)}s" cx="${r1(200 + r() * 1200)}" cy="${r1(520 + r() * 300)}" rx="${r1(220 + r() * 160)}" ry="${r1(24 + r() * 26)}" fill="url(#smoke)"/>`
  }

  return out
}

function bigStar(x, y, k, color) {
  return `<g class="tw" style="--d:${r1(3 + k)}s;--l:${r1(-k * 2)}s"><circle cx="${x}" cy="${y}" r="${r1(16 * k)}" fill="url(#sglow)"/><circle cx="${x}" cy="${y}" r="${r1(2.6 * k)}" fill="${color}"/><path d="M${x - 30 * k} ${y}H${x + 30 * k}M${x} ${y - 30 * k}V${y + 30 * k}" stroke="${color}" stroke-width="1.5" opacity=".85"/></g>`
}

// Glowing specks of gas that rise past the pillars and fade out, so a restart happens unseen.
function sparks(r) {
  let out = ''

  for (let i = 0; i < 44; i++) {
    const x = r1(120 + r() * 1360)
    const col = r() < 0.5 ? '#ffb27a' : r() < 0.5 ? '#ff8fc0' : '#8fe8e0'

    out += `<g class="spark" style="--d:${r1(10 + r() * 12)}s;--l:${r1(-r() * 20)}s;--x:${r1((r() - 0.5) * 80)}px"><circle cx="${x}" cy="${r1(560 + r() * 330)}" r="${r1(1.3 + r() * 2.2)}" fill="${col}"/></g>`
  }

  return out
}

export function buildScene() {
  const r = rng(419)

  const defs =
    `<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0620"/><stop offset=".55" stop-color="#1e0f3c"/><stop offset="1" stop-color="#3a1646"/></linearGradient>` +
    `<linearGradient id="dust" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a3a56"/><stop offset=".4" stop-color="#3a2040"/><stop offset="1" stop-color="#150a24"/></linearGradient>` +
    `<linearGradient id="dustlit" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#ff9a6a" stop-opacity=".5"/><stop offset=".45" stop-color="#ff9a6a" stop-opacity="0"/></linearGradient>` +
    rgrad('sglow', '#ffe0ee', 0.7) + rgrad('blue', '#5a8fff', 0.4) + rgrad('smoke', '#1c0f30', 0.75) + rgrad('pink', '#ff6aa8', 0.5) + rgrad('teal', '#38d0c8', 0.4) + rgrad('violet', '#8a5af0', 0.5) + rgrad('gold', '#ffc27a', 0.5) +
    `<radialGradient id="newstar"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".25" stop-color="#ffd6e4" stop-opacity=".6"/><stop offset="1" stop-color="#ff8ab8" stop-opacity="0"/></radialGradient>`

  const classes = ['tw', 'flick', 'wisp', 'cloudA', 'cloudB', 'spark', 'rays']
  const css = `
.tw{animation:tw var(--d,4s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.flick{animation:flick var(--d,3s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.wisp{animation:wisp var(--d,70s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.cloudA{animation:cloud 40s ease-in-out infinite alternate}
.cloudB{animation:cloud 55s ease-in-out infinite alternate-reverse}
.spark{animation:spark var(--d,14s) linear infinite;animation-delay:var(--l,0s)}
.rays{animation:rays 9s ease-in-out infinite alternate}
@keyframes spark{0%{transform:translate(0,0);opacity:0}12%{opacity:.9}85%{opacity:.7}100%{transform:translate(var(--x),-420px);opacity:0}}
@keyframes rays{from{opacity:.5}to{opacity:1}}
@keyframes tw{from{opacity:.2}to{opacity:1}}
@keyframes flick{from{opacity:.55}to{opacity:1}}
@keyframes wisp{from{transform:translateX(-80px)}to{transform:translateX(90px)}}
@keyframes cloud{from{transform:translate(-24px,6px) scale(.97)}to{transform:translate(28px,-8px) scale(1.04)}}
@media (prefers-reduced-motion:reduce){${classes.map(c => '.' + c).join(',')}{animation:none}}
`

  const body =
    `<rect width="${W}" height="${H}" fill="url(#bg)"/>` +
    `<g class="cloudA"><ellipse cx="520" cy="330" rx="640" ry="300" fill="url(#pink)"/><ellipse cx="1180" cy="520" rx="560" ry="260" fill="url(#violet)"/></g>` +
    `<g class="cloudB"><ellipse cx="900" cy="250" rx="620" ry="240" fill="url(#teal)"/><ellipse cx="380" cy="620" rx="440" ry="220" fill="url(#gold)"/></g>` +
    stars(r) +
    `<g class="rays"><path d="M1380 60L1180 560L1260 560Z" fill="#bcd6ff" opacity=".08"/><path d="M1380 60L1300 560L1420 560Z" fill="#bcd6ff" opacity=".06"/><path d="M1380 60L1090 560L1130 560Z" fill="#ffd2e4" opacity=".07"/></g>` +
    `<circle cx="1380" cy="70" r="150" fill="url(#blue)"/>` +
    bigStar(1380, 70, 2, '#fff') + bigStar(1330, 110, 1, '#cfe0ff') + bigStar(1440, 40, 0.9, '#fff') + bigStar(110, 120, 1.2, '#ffe2ee') + bigStar(700, 150, 1, '#fff') + bigStar(1500, 420, 0.9, '#cfe0ff') +
    `<g opacity=".4" transform="translate(0 40)">${pillar(150, 120, 420, r, 7)}${pillar(1500, 140, 460, r, 8)}${pillar(800, 90, 300, r, 9)}</g>` +
    pillar(1240, 190, 330, r, 5) +
    pillar(980, 240, 560, r, 2) +
    pillar(360, 300, 640, r, 1) +
    pillar(640, 130, 380, r, 3) +
    wisps(r) +
    sparks(r)

  return svg(defs, css, body)
}
