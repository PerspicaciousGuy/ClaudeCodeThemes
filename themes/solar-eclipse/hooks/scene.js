// Vector art on a 1600x900 canvas.
// Pure SVG + CSS animation: no script, nothing loaded.

const W = 1600
const H = 900
const SX = 560
const SY = 330
const SUN = 90
const MOON = 94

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

  for (let i = 0; i < 260; i++) {
    const x = r1(r() * W)
    const y = r1(r() * 600)
    const s = r1(0.6 + r() * 1.3)

    if (i % 4 === 0) blink += `<circle class="tw" style="--d:${r1(2.5 + r() * 4)}s;--l:${r1(-r() * 6)}s" cx="${x}" cy="${y}" r="${s}" fill="#fff"/>`
    else still += `<circle cx="${x}" cy="${y}" r="${s}" fill="#e8eeff" opacity="${r1(0.3 + r() * 0.5)}"/>`
  }

  return still + blink
}

// Streamers of the corona: long near the sun's equator, short at the poles.
function streamers(r, count, scale, opacity) {
  let out = ''

  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (r() - 0.5) * 0.15
    const equator = Math.pow(Math.cos(a), 2)
    const len = (SUN + (120 + r() * 160) * scale * (0.5 + equator * 1.1))
    const wid = 0.05 + r() * 0.07
    const p = (rad, ang) => `${r1(SX + rad * Math.cos(ang))} ${r1(SY + rad * Math.sin(ang))}`

    out += `<path d="M${p(SUN - 4, a - wid)}Q${p(len * 0.5, a - wid * 0.5)} ${p(len, a)}Q${p(len * 0.5, a + wid * 0.5)} ${p(SUN - 4, a + wid)}Z" fill="#dfe8ff" opacity="${r1(opacity * (0.6 + r() * 0.6))}"/>`
  }

  return out
}

function planet(x, y, k, color) {
  return `<g class="tw" style="--d:${r1(3 + k)}s;--l:${r1(-k * 3)}s"><circle cx="${x}" cy="${y}" r="${r1(16 * k)}" fill="url(#sglow)"/><circle cx="${x}" cy="${y}" r="${r1(3.6 * k)}" fill="${color}"/></g>`
}

// Skywatchers on the hill: three figures and a telescope on a tripod.
function watchers() {
  const person = (x, y, h) => `<g fill="#050609"><circle cx="${x}" cy="${y - h}" r="${r1(h * 0.14)}"/><path d="M${x - h * 0.16} ${y}L${x - h * 0.1} ${y - h * 0.84}H${x + h * 0.1}L${x + h * 0.16} ${y}Z"/></g>`

  return (
    `<g transform="translate(1010 738)">${person(0, 0, 40)}${person(26, 2, 32)}${person(-30, 3, 28)}` +
    `<path d="M62 2L72 -34M82 2L72 -34M72 2V-34" stroke="#050609" stroke-width="3"/><path d="M58 -38L98 -52" stroke="#050609" stroke-width="7" stroke-linecap="round"/></g>`
  )
}

function birds() {
  const one = ([dx, dy, l]) => `<g transform="translate(${dx} ${dy})"><g class="flap" style="--l:${l}s"><path d="M-12 0Q-6 -8 0 0Q6 -8 12 0" fill="none" stroke="#06070c" stroke-width="2.6" stroke-linecap="round"/></g></g>`

  return `<g class="pass">${[[0, 600, 0], [34, 618, -0.3], [-30, 628, -0.6], [64, 592, -0.2]].map(one).join('')}</g>`
}

function cloudsLit() {
  return `<g class="cl"><ellipse cx="900" cy="470" rx="320" ry="26" fill="#aab4d0" opacity=".12"/><ellipse cx="1180" cy="520" rx="260" ry="20" fill="#aab4d0" opacity=".1"/></g><g class="cl2"><ellipse cx="260" cy="520" rx="300" ry="24" fill="#aab4d0" opacity=".1"/><ellipse cx="640" cy="560" rx="280" ry="18" fill="#aab4d0" opacity=".09"/></g>`
}

// Lit windows of a far-off town that has switched its lights on for the dark.
function town(r) {
  let out = ''

  for (let i = 0; i < 46; i++) {
    out += `<rect class="lite" style="--d:${r1(2 + r() * 5)}s;--l:${r1(-r() * 5)}s" x="${r1(1120 + r() * 420)}" y="${r1(742 + r() * 14)}" width="3" height="3" fill="#ffd27a"/>`
  }

  return out
}

function hills() {
  return (
    `<rect y="620" width="${W}" height="130" fill="url(#glowband)"/>` +
    `<path d="M0 760Q180 700 420 740T860 726T1240 748T1600 716V900H0Z" fill="#0c0d14"/>` +
    `<path d="M0 810Q260 770 520 800T1060 790T1600 806V900H0Z" fill="#07080d"/>` +
    `<g fill="#07080d"><path d="M140 800l14-52l14 52Z"/><path d="M176 802l11-40l11 40Z"/><path d="M1380 796l14-56l14 56Z"/><path d="M1420 800l10-38l10 38Z"/><path d="M1344 800l9-30l9 30Z"/></g>`
  )
}

export function buildScene() {
  const r = rng(523)

  const defs =
    `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#02030a"/><stop offset=".55" stop-color="#0a1230"/><stop offset=".8" stop-color="#2a2238"/><stop offset="1" stop-color="#5a3a3a"/></linearGradient>` +
    `<linearGradient id="glowband" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e88a4a" stop-opacity="0"/><stop offset=".75" stop-color="#e88a4a" stop-opacity=".5"/><stop offset="1" stop-color="#c05a30" stop-opacity=".5"/></linearGradient>` +
    rgrad('sglow', '#fff4d8', 0.7) + rgrad('halo', '#cfe0ff', 0.55) + rgrad('inner', '#fff4d8', 0.95) + rgrad('flare', '#fff', 1)

  const classes = ['lite', 'tw', 'moon', 'flick', 'sway', 'diaL', 'diaR', 'pass', 'flap', 'cl', 'cl2']
  const css = `
.tw{animation:tw var(--d,4s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.moon{animation:moon 26s cubic-bezier(.37,0,.63,1) infinite alternate}
.flick{animation:flick var(--d,5s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.sway{animation:sway 40s ease-in-out infinite alternate;transform-box:view-box;transform-origin:${SX}px ${SY}px}
.diaR{animation:diaR 26s linear infinite alternate}
.diaL{animation:diaL 26s linear infinite alternate}
.pass{animation:pass 36s linear infinite}
.flap{animation:flap .8s ease-in-out infinite alternate;animation-delay:var(--l,0s);transform-box:fill-box;transform-origin:center}
.cl{animation:cl 60s ease-in-out infinite alternate}
.cl2{animation:cl 80s ease-in-out infinite alternate-reverse}
@keyframes pass{0%{transform:translate(-120px,0);opacity:0}8%{opacity:1}92%{opacity:1}100%{transform:translate(1760px,-30px);opacity:0}}
@keyframes flap{from{transform:scaleY(1)}to{transform:scaleY(-.5)}}
@keyframes cl{from{transform:translateX(-40px)}to{transform:translateX(50px)}}
.lite{animation:tw var(--d,4s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
@keyframes tw{from{opacity:.25}to{opacity:1}}
@keyframes moon{from{transform:translateX(-15px)}to{transform:translateX(15px)}}
@keyframes flick{from{opacity:.65}to{opacity:1}}
@keyframes sway{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}
@keyframes diaR{0%{opacity:1}6%,100%{opacity:0}}
@keyframes diaL{0%,94%{opacity:0}100%{opacity:1}}
@media (prefers-reduced-motion:reduce){${classes.map(c => '.' + c).join(',')}{animation:none}}
`

  const body =
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>` +
    stars(r) +
    `<circle cx="${SX}" cy="${SY}" r="420" fill="url(#halo)"/>` +
    `<g class="sway"><g class="flick" style="--d:4.2s">${streamers(r, 30, 1, 0.2)}</g><g class="flick" style="--d:6.4s;--l:-2s">${streamers(r, 22, 0.6, 0.26)}</g></g>` +
    `<circle cx="${SX}" cy="${SY}" r="${SUN + 26}" fill="url(#inner)" opacity=".6"/>` +
    `<circle cx="${SX}" cy="${SY}" r="${SUN}" fill="#fff6e0"/>` +
    `<g class="moon"><circle cx="${SX}" cy="${SY}" r="${MOON}" fill="#020207"/></g>` +
    `<g class="diaR"><circle cx="${SX + SUN - 2}" cy="${SY}" r="34" fill="url(#flare)"/></g><g class="diaL"><circle cx="${SX - SUN + 2}" cy="${SY}" r="34" fill="url(#flare)"/></g>` +
    cloudsLit() +
    planet(880, 250, 1.4, '#fff6e8') + planet(300, 150, 1.1, '#ffe9c0') + planet(1130, 420, 0.8, '#cfe0ff') +
    birds() +
    hills() +
    watchers() +
    town(r)

  return svg(defs, css, body)
}
