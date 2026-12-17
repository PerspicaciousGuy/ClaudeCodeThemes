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

const r1 = n => Math.round(n * 10) / 10

function rgrad(id, color, inner = 0.7) {
  return `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${inner}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`
}

function lgrad(id, stops) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([at, c]) => `<stop offset="${at}" stop-color="${c}"/>`).join('')}</linearGradient>`
}

// Flakes fall the whole height and fade at both ends; with motion off they stay where they are drawn.
function snow(r, count, color) {
  let out = ''

  for (let i = 0; i < count; i++) {
    const y = r1(r() * H)

    out += `<g class="fall" style="--d:${r1(11 + r() * 14)}s;--l:${r1(-r() * 25)}s;--a:${r1(-y - 10)}px;--b:${r1(H - y + 10)}px;--x:${r1((r() - 0.5) * 110)}px"><circle cx="${r1(r() * W)}" cy="${y}" r="${r1(1.2 + r() * 2.8)}" fill="${color}"/></g>`
  }

  return out
}

// Coloured bulbs hung along a swag of wire, blinking in three phases.
function lights(x1, y1, x2, y2, sag, count) {
  const colors = ['#ff5a5a', '#ffd257', '#5ad08a', '#62b4ff', '#ff8ad0']
  let out = `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag * 2} ${x2} ${y2}" fill="none" stroke="#243028" stroke-width="2"/>`

  for (let i = 1; i < count; i++) {
    const t = i / count
    const x = r1(x1 + (x2 - x1) * t)
    const y = r1(y1 + (y2 - y1) * t + 4 * sag * t * (1 - t) + 6)

    out += `<g class="tw" style="--d:1.4s;--l:${r1(-(i % 3) * 0.93)}s"><circle cx="${x}" cy="${y}" r="12" fill="${colors[i % 5]}" opacity=".25"/><circle cx="${x}" cy="${y}" r="5" fill="${colors[i % 5]}"/></g>`
  }

  return out
}

// A decorated fir standing on (x, base): tiers, tinsel, baubles and a star.
function xmasTree(r, x, base, h, green, tinsel) {
  const colors = ['#ff5a5a', '#ffd257', '#62b4ff', '#ff8ad0', '#fff']
  let out = `<rect x="${x - h * 0.05}" y="${base - h * 0.12}" width="${h * 0.1}" height="${h * 0.12}" fill="#5a3a26"/>`

  for (let i = 0; i < 4; i++) {
    const top = base - h + i * h * 0.19
    const bottom = base - h * 0.64 + i * h * 0.19
    const half = h * (0.17 + i * 0.065)

    out += `<path d="M${x} ${r1(top)}L${r1(x + half)} ${r1(bottom)}Q${x} ${r1(bottom + h * 0.05)} ${r1(x - half)} ${r1(bottom)}Z" fill="${green}"/>`
    out += `<path d="M${r1(x - half * 0.8)} ${r1(bottom - h * 0.04)}Q${x} ${r1(bottom + h * 0.02)} ${r1(x + half * 0.7)} ${r1(bottom - h * 0.09)}" fill="none" stroke="${tinsel}" stroke-width="${r1(h * 0.012)}" stroke-linecap="round"/>`

    for (let k = 0; k < 4 + i; k++) {
      const bx = r1(x + (r() - 0.5) * half * 1.4)
      const by = r1(bottom - r() * h * 0.11)

      out += `<circle class="tw" style="--d:${r1(1.2 + r() * 2)}s;--l:${r1(-r() * 3)}s" cx="${bx}" cy="${by}" r="${r1(h * 0.016)}" fill="${colors[k % 5]}"/>`
    }
  }

  const sy = base - h - h * 0.02
  const s = h * 0.06

  return out + `<circle cx="${x}" cy="${r1(sy)}" r="${r1(s * 2.4)}" fill="url(#glow)"/><path d="M${x} ${r1(sy - s)}l${r1(s * 0.28)} ${r1(s * 0.66)}h${r1(s * 0.72)}l${r1(-s * 0.58)} ${r1(s * 0.44)}l${r1(s * 0.22)} ${r1(s * 0.7)}l${r1(-s * 0.64)} ${r1(-s * 0.42)}l${r1(-s * 0.64)} ${r1(s * 0.42)}l${r1(s * 0.22)} ${r1(-s * 0.7)}l${r1(-s * 0.58)} ${r1(-s * 0.44)}h${r1(s * 0.72)}Z" fill="#ffd257"/>`
}

function gift(x, base, w, h, box, ribbon) {
  return `<rect x="${x}" y="${base - h}" width="${w}" height="${h}" rx="3" fill="${box}"/><rect x="${x + w / 2 - 5}" y="${base - h}" width="10" height="${h}" fill="${ribbon}"/><rect x="${x - 3}" y="${base - h - 4}" width="${w + 6}" height="12" rx="3" fill="${box}"/><path d="M${x + w / 2} ${base - h - 4}c-26 -30 -36 6 0 0c36 6 26 -30 0 0" fill="none" stroke="${ribbon}" stroke-width="6"/>`
}

// Puffs that rise from a chimney or a cup and fade away.
function smoke(x, y, color) {
  let out = ''

  for (let i = 0; i < 5; i++) out += `<g class="puff" style="--l:${r1(-i * 1.6)}s"><circle cx="${x}" cy="${y}" r="13" fill="${color}"/></g>`

  return out
}

function svg(defs, extra, names, body) {
  const classes = ['tw', 'fall', 'puff', ...names]
  const css = `
.tw{animation:tw var(--d,3s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.fall{animation:fall var(--d,16s) linear infinite;animation-delay:var(--l,0s)}
.puff{animation:puff 8s linear infinite;animation-delay:var(--l,0s);transform-box:fill-box;transform-origin:center}
@keyframes tw{from{opacity:.3}to{opacity:1}}
@keyframes fall{0%{transform:translate(0,var(--a));opacity:0}6%,92%{opacity:.95}100%{transform:translate(var(--x),var(--b));opacity:0}}
@keyframes puff{0%{transform:translate(0,0) scale(.5);opacity:0}15%{opacity:.6}100%{transform:translate(40px,-110px) scale(2.2);opacity:0}}
${extra}
@media (prefers-reduced-motion:reduce){${classes.map(c => '.' + c).join(',')}{animation:none}}
`

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs>${rgrad('glow', '#ffe7a0', 0.8)}${defs}</defs><style>${css}</style>${body}</svg>`
}

function lollipop(x, base, rad, a, b) {
  let swirl = ''

  for (let i = 0; i < 4; i++) swirl += `<circle r="${r1(rad * (1 - i * 0.24))}" fill="${i % 2 ? b : a}"/>`

  return `<rect x="${x - 6}" y="${r1(base - rad * 2.4)}" width="12" height="${r1(rad * 2.4)}" rx="5" fill="#fff"/><g transform="translate(${x} ${r1(base - rad * 2.6)})"><g class="sway">${swirl}<path d="M0 0q${rad * 0.5} ${-rad * 0.5} ${r1(rad * 0.2)} ${r1(-rad * 0.95)}" fill="none" stroke="#fff" stroke-width="5" opacity=".7"/></g></g>`
}

function cane(x, base, h, flip) {
  const d = `M${x} ${base}V${base - h}a${r1(h * 0.18)} ${r1(h * 0.18)} 0 0 ${flip ? 0 : 1} ${r1(flip ? -h * 0.36 : h * 0.36)} 0`

  return `<path d="${d}" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#d93a4a" stroke-width="22" stroke-dasharray="18 22"/>`
}

function gingerman(x, base, k, delay) {
  return `<g transform="translate(${x} ${base}) scale(${k})"><g class="hop" style="--l:${delay}s"><path d="M0 -70V-40M0 -40L-24 -8M0 -40L24 -8M0 -66L-36 -54M0 -66L36 -80" fill="none" stroke="#b0713a" stroke-width="26" stroke-linecap="round"/><circle cy="-100" r="27" fill="#b0713a"/><circle cx="-9" cy="-106" r="3.5" fill="#3a1e10"/><circle cx="9" cy="-106" r="3.5" fill="#3a1e10"/><path d="M-11 -92q11 11 22 0M-34 -60l6 10M30 -84l8 9M-28 -16l12 8M18 -8l12 -8" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><circle cy="-64" r="5" fill="#d93a4a"/><circle cy="-48" r="5" fill="#3f9a5a"/></g></g>`
}

// Icing that drips along an edge from (x1,y1) to (x2,y2).
function icing(x1, y1, x2, y2) {
  const n = Math.round(Math.hypot(x2 - x1, y2 - y1) / 34)
  let d = `M${x1} ${y1}`

  for (let i = 1; i <= n; i++) {
    const x = x1 + ((x2 - x1) * i) / n
    const y = y1 + ((y2 - y1) * i) / n

    d += `Q${r1(x - (x2 - x1) / n / 2)} ${r1(y - (y2 - y1) / n / 2 + 30)} ${r1(x)} ${r1(y)}`
  }

  return `<path d="${d}" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`
}

export function buildScene() {
  const r = rng(808)
  const candy = ['#d93a4a', '#f08a2c', '#ffd257', '#3f9a5a', '#4a8ad8', '#b060c8']
  const drop = (x, y, k, c) => `<path d="M${r1(x - 18 * k)} ${y}q0 ${r1(-30 * k)} ${r1(18 * k)} ${r1(-30 * k)}q${r1(18 * k)} 0 ${r1(18 * k)} ${r1(30 * k)}z" fill="${c}"/><circle cx="${r1(x - 5 * k)}" cy="${r1(y - 18 * k)}" r="${r1(3 * k)}" fill="#fff" opacity=".8"/>`
  let tiles = ''
  let drops = ''
  let path = ''

  for (let row = 0; row < 4; row++) {
    for (let i = 0; i <= row * 2 + 2; i++) tiles += `<circle cx="${800 + (i - row - 1) * 52}" cy="${318 + row * 40}" r="15" fill="${candy[(row + i) % 6]}"/><circle cx="${795 + (i - row - 1) * 52}" cy="${313 + row * 40}" r="4" fill="#fff" opacity=".7"/>`
  }

  for (let i = 0; i < 40; i++) drops += drop(r1(r() * W), r1(740 + r() * 150), r1(0.5 + r() * 0.8), candy[i % 6])

  for (let i = 0; i < 46; i++) {
    const t = i / 46
    const x = 800 + Math.sin(t * 4.2) * 120 * t + (r() - 0.5) * (30 + t * 110)

    path += `<ellipse cx="${r1(x)}" cy="${r1(700 + t * 200)}" rx="${r1(14 + t * 30)}" ry="${r1(6 + t * 12)}" fill="${['#e8b0a0', '#d8c0e0', '#f0d090'][i % 3]}"/>`
  }

  const cloud = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="drift"><circle r="44" fill="${c}"/><circle cx="-52" cy="14" r="30" fill="${c}"/><circle cx="52" cy="12" r="34" fill="${c}"/><rect x="-70" y="14" width="140" height="30" rx="15" fill="${c}"/></g></g>`
  const window = (x, y) => `<circle cx="${x}" cy="${y}" r="56" fill="url(#glow)"/><rect x="${x - 34}" y="${y - 34}" width="68" height="68" rx="14" fill="#ffd978" stroke="#fff" stroke-width="10"/><path d="M${x} ${y - 34}v68M${x - 34} ${y}h68" stroke="#fff" stroke-width="6"/>`

  const body =
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>` +
    `<circle cx="220" cy="140" r="130" fill="url(#glow)"/><circle cx="220" cy="140" r="62" fill="#ffe49a"/>` +
    cloud(480, 130, 1, '#fff') + cloud(1150, 100, 0.8, '#ffe4ee') + cloud(1440, 230, 1.1, '#fff') + cloud(90, 340, 0.7, '#ffe4ee') +
    `<path d="M0 560Q220 420 470 540T980 520T1600 500V900H0Z" fill="#f6c8d8"/>` +
    `<path d="M0 640Q320 540 640 640T1200 620T1600 630V900H0Z" fill="#cfe8d8"/>` +
    [90, 250, 420, 1180, 1330, 1520].map((x, i) => lollipop(x, 650 + (i % 3) * 14, 34 + (i % 2) * 12, candy[i], '#fff')).join('') +
    `<path d="M0 700Q400 660 800 694T1600 684V900H0Z" fill="#fdfaff"/>` +
    path +
    `<rect x="946" y="230" width="62" height="150" fill="#a8682e"/><rect x="934" y="216" width="86" height="28" rx="14" fill="#fff"/>` + smoke(977, 200, '#fff') +
    `<rect x="600" y="440" width="400" height="260" rx="10" fill="#c98a48"/>` +
    `<path d="M548 462L800 250L1052 462Z" fill="#a8602c"/>` + tiles +
    icing(552, 462, 800, 254) + icing(800, 254, 1048, 462) + icing(600, 462, 1000, 462) +
    `<path d="M744 700v-110a56 56 0 0 1 112 0v110z" fill="#7a4a24" stroke="#fff" stroke-width="10"/><circle cx="834" cy="636" r="8" fill="#ffd257"/>` +
    `<circle cx="800" cy="566" r="24" fill="none" stroke="#2f7a44" stroke-width="13"/><circle cx="800" cy="590" r="8" fill="#d93a4a"/>` +
    window(668, 550) + window(932, 550) +
    lights(600, 468, 1000, 468, 16, 14) +
    icing(600, 690, 1000, 690) +
    cane(580, 702, 190, true) + cane(1020, 702, 190, false) + cane(170, 790, 150, false) + cane(1440, 800, 170, true) +
    xmasTree(r, 1240, 790, 250, '#4fae7a', '#fff') + xmasTree(r, 370, 776, 210, '#5cbc88', '#ff8ab0') +
    drops +
    gingerman(500, 850, 1, 0) + gingerman(1100, 846, 0.95, -0.6) + gingerman(1170, 872, 0.65, -1.1) +
    snow(r, 60, '#ffffff') + snow(r, 30, '#ff9ab8')

  return svg(
    lgrad('sky', [[0, '#b6dcff'], [0.55, '#f8dcea'], [1, '#fff0d8']]),
    `.drift{animation:drift 50s ease-in-out infinite alternate}
.sway{animation:sway 4s ease-in-out infinite alternate}
.hop{animation:hop 1.1s ease-in-out infinite alternate;animation-delay:var(--l,0s)}
@keyframes drift{from{transform:translateX(-40px)}to{transform:translateX(50px)}}
@keyframes sway{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}
@keyframes hop{from{transform:translateY(0)}to{transform:translateY(-16px)}}`,
    ['drift', 'sway', 'hop'],
    body,
  )
}
