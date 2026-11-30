// Vector art on a 1600x900 canvas.
// Pure SVG + CSS animation: no script, nothing loaded.

const W = 1600
const H = 900
const NIGHT = false

const P = NIGHT
  ? {
      sky: [[0, '#050a1e'], [0.5, '#12204a'], [1, '#2a3c70']],
      orb: '#f4f0d8', halo: '#b9c6ff', mist: '#7d92cc', mistO: 0.13,
      mountain: '#1d2b55', snow: '#8e9cc6', far: '#192c52', mid: '#12254a', near: '#0e1e3c', pine: '#0a1a2c',
      ground: ['#143048', '#0a1a2a'], water: ['#2c4c7c', '#0a1730'], ripple: '#a8c4ff', bank: '#22344c', stone: '#33455e',
      roof: '#1b2238', tile: '#34406a', ridge: '#0d1122', wall: '#2e2d48', wood: '#1b1420', woodHi: '#3a2a36', pane: '#ffc468', paneLine: '#7a4a22', noren: '#27386e',
      bridge: '#6a2a34', bridgeDark: '#3f1820', trunk: '#150f18', leaf: ['#12302e', '#173a34', '#0d2626'], fruit: '#a85a2c', fruitHi: '#e08a48', grass: '#16384a',
    }
  : {
      sky: [[0, '#b8dcec'], [0.55, '#f3e8d6'], [1, '#fbd8c0']],
      orb: '#fff6dc', halo: '#ffdca8', mist: '#ffffff', mistO: 0.55,
      mountain: '#a6bbd6', snow: '#fdf8f0', far: '#a8c7b6', mid: '#7dab8a', near: '#5f946a', pine: '#3f6e53',
      ground: ['#a6c878', '#6d9a4e'], water: ['#c4e6e6', '#58a2b4'], ripple: '#ffffff', bank: '#c9bd9a', stone: '#9a9684',
      roof: '#4b5668', tile: '#6e7b92', ridge: '#333c4b', wall: '#f4e7cd', wood: '#6e482f', woodHi: '#94684a', pane: '#fdf6e4', paneLine: '#9a7550', noren: '#2f4d8a',
      bridge: '#bb4c30', bridgeDark: '#86301f', trunk: '#5c3e2b', leaf: ['#5f8e3e', '#76a64c', '#4c7a34'], fruit: '#ef7a1f', fruitHi: '#ffb45a', grass: '#4f8038',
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

// A vertical gradient from a list of [offset, color, opacity?] stops.
function vgrad(id, stops) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`
}

function rgrad(id, color, inner = 0.7) {
  return `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${inner}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`
}

const r1 = n => Math.round(n * 10) / 10

// A rolling ridge line: its height at any x, so trees can stand on it.
const ridgeAt = (base, amp, wave, phase) => x => base + amp * Math.sin(x / wave + phase) + amp * 0.45 * Math.sin(x / (wave * 0.43) + phase * 2.1)

function ridge(fn, color) {
  let d = `M-20 ${H + 20} L-20 ${r1(fn(-20))}`

  for (let x = 20; x <= W + 20; x += 40) {
    d += ` L${x} ${r1(fn(x))}`
  }

  return `<path d="${d} L${W + 20} ${H + 20} Z" fill="${color}"/>`
}

// A pine in three tiers, standing on (x, y).
function pine(x, y, s) {
  return `<path transform="translate(${r1(x)} ${r1(y)}) scale(${r1(s)})" d="M0 -64 L16 -36 L8 -36 L22 -16 L12 -16 L28 6 L-28 6 L-12 -16 L-22 -16 L-8 -36 L-16 -36 Z" fill="${P.pine}"/>`
}

// A paper window with a wooden grid; at night it is lit and glows.
function pane(x, y, w, h) {
  const bars =
    [1, 2, 3].map(i => `M${r1(x + (w * i) / 4)} ${y}V${y + h}`).join('') + [1, 2].map(i => `M${x} ${r1(y + (h * i) / 3)}H${x + w}`).join('')
  const glow = NIGHT ? `<ellipse class="lamp" style="--l:${-(x % 5)}s" cx="${x + w / 2}" cy="${y + h / 2}" rx="${w}" ry="${h}" fill="url(#lampg)"/>` : ''

  return `${glow}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${P.pane}"/><path d="${bars}" stroke="${P.paneLine}" stroke-width="2.4" fill="none"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${P.wood}" stroke-width="5"/>`
}

// A tiled roof with upswept eaves, resting at height y around cx.
function roof(cx, y, half, rise) {
  const top = half * 0.58
  const shape = `M${cx - half - 38} ${y + 2} Q${cx - half + 6} ${y - 8} ${cx - top} ${y - rise} L${cx + top} ${y - rise} Q${cx + half - 6} ${y - 8} ${cx + half + 38} ${y + 2} Q${cx} ${y + 20} ${cx - half - 38} ${y + 2} Z`
  let lines = ''

  for (let i = -6; i <= 6; i++) {
    const t = i / 6.6

    lines += `M${r1(cx + t * top)} ${y - rise + 6} Q${r1(cx + t * (top + half) * 0.5)} ${r1(y - rise * 0.35)} ${r1(cx + t * (half + 22))} ${y + 7}`
  }

  return `<path d="${shape}" fill="${P.roof}"/><path d="${lines}" stroke="${P.tile}" stroke-width="3.2" fill="none"/><path d="M${cx - half - 38} ${y + 2} Q${cx} ${y + 20} ${cx + half + 38} ${y + 2}" stroke="${P.ridge}" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="${cx - top - 14}" y="${y - rise - 9}" width="${top * 2 + 28}" height="15" rx="7" fill="${P.ridge}"/><circle cx="${cx - top - 14}" cy="${y - rise - 6}" r="9" fill="${P.ridge}"/><circle cx="${cx + top + 14}" cy="${y - rise - 6}" r="9" fill="${P.ridge}"/>`
}

// A timber house: stone footing, plaster walls, posts, windows, a doorway with a split curtain.
function house(cx, base, w, h) {
  const x = cx - w / 2
  const pw = w * 0.24
  const ph = h * 0.52
  const door = w * 0.22
  const dx = cx - door / 2
  let noren = ''

  for (let i = 0; i < 3; i++) {
    noren += `<g class="noren" style="--l:${-i * 0.7}s;transform-origin:${r1(dx + (door / 3) * (i + 0.5))}px ${base - h * 0.74}px"><rect x="${r1(dx + (door / 3) * i + 1)}" y="${r1(base - h * 0.74)}" width="${r1(door / 3 - 2)}" height="${r1(h * 0.32)}" fill="${P.noren}"/><circle cx="${r1(dx + (door / 3) * (i + 0.5))}" cy="${r1(base - h * 0.58)}" r="${r1(door / 14)}" fill="#f4ead4" opacity=".8"/></g>`
  }

  return (
    `<ellipse cx="${cx}" cy="${base + 8}" rx="${w * 0.68}" ry="14" fill="#000" opacity=".18"/>` +
    `<rect x="${x}" y="${base - h}" width="${w}" height="${h}" fill="${P.wall}"/>` +
    `<rect x="${x}" y="${base - h * 0.2}" width="${w}" height="${h * 0.2}" fill="${P.woodHi}"/>` +
    `<rect x="${dx}" y="${base - h * 0.74}" width="${door}" height="${h * 0.74}" fill="${NIGHT ? '#6a3c20' : P.wood}"/>` +
    pane(r1(x + w * 0.07), r1(base - h * 0.76), r1(pw), r1(ph)) +
    pane(r1(x + w * 0.93 - pw), r1(base - h * 0.76), r1(pw), r1(ph)) +
    noren +
    `<path d="M${x} ${base - h}V${base}M${x + w} ${base - h}V${base}M${dx} ${base - h}V${base}M${dx + door} ${base - h}V${base}" stroke="${P.wood}" stroke-width="7"/>` +
    `<rect x="${x - 8}" y="${base - 6}" width="${w + 16}" height="12" rx="4" fill="${P.stone}"/>` +
    `<rect x="${x}" y="${base - h}" width="${w}" height="12" fill="#000" opacity=".22"/>` +
    roof(cx, base - h, w / 2, h * 0.68)
  )
}

function pagoda(x, y) {
  let g = `<g transform="translate(${x} ${y})">`

  for (let i = 0; i < 3; i++) {
    const w = 46 - i * 10
    const top = -i * 44

    g += `<rect x="${-w / 2}" y="${top - 30}" width="${w}" height="32" fill="${P.wall}"/><rect x="-4" y="${top - 22}" width="8" height="18" fill="${NIGHT ? P.pane : P.wood}"/><path d="M${-w - 4} ${top - 26} Q${-w / 2} ${top - 32} ${-w / 3} ${top - 46} L${w / 3} ${top - 46} Q${w / 2} ${top - 32} ${w + 4} ${top - 26} Z" fill="${P.roof}"/>`
  }

  return `${g}<path d="M0 -132V-166" stroke="${P.ridge}" stroke-width="3"/><circle cx="0" cy="-166" r="4" fill="${P.ridge}"/></g>`
}

function stoneLantern(x, y) {
  const glow = NIGHT ? `<circle class="lamp" cx="${x}" cy="${y - 80}" r="86" fill="url(#lampg)"/>` : ''

  return `${glow}<g transform="translate(${x} ${y})"><ellipse cy="6" rx="40" ry="8" fill="#000" opacity=".2"/><path d="M-30 4H30L22 -10H-22Z M-10 -10H10L7 -60H-7Z M-26 -60H26L20 -70H-20Z" fill="${P.stone}"/><rect x="-18" y="-96" width="36" height="26" fill="${P.stone}"/><rect x="-9" y="-92" width="18" height="18" fill="${NIGHT ? P.pane : P.ridge}"/><path d="M-38 -96 Q-18 -102 -10 -118 H10 Q18 -102 38 -96 Z" fill="${P.stone}"/><circle cy="-124" r="7" fill="${P.stone}"/></g>`
}

function bridge() {
  const q = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * t * (1 - t) * b + t * t * c
  let posts = ''

  for (let i = 0; i <= 8; i++) {
    const t = i / 8
    const x = r1(q(868, 1065, 1262, t))
    const y = r1(q(742, 642, 742, t))

    posts += `<rect x="${x - 5}" y="${y - 46}" width="10" height="50" fill="${P.bridge}"/><circle cx="${x}" cy="${y - 48}" r="6" fill="${P.bridgeDark}"/>`
  }

  return (
    `<path d="M890 776 Q1065 846 1240 776" stroke="${P.bridgeDark}" stroke-width="14" fill="none" opacity=".25"/>` +
    `<path d="M868 742 Q1065 642 1262 742 L1262 772 Q1065 676 868 772 Z" fill="${P.bridgeDark}"/>` +
    `<path d="M868 742 Q1065 642 1262 742" stroke="${P.bridge}" stroke-width="13" fill="none"/>` +
    posts +
    `<path d="M868 706 Q1065 604 1262 706" stroke="${P.bridge}" stroke-width="9" fill="none" stroke-linecap="round"/>`
  )
}

function persimmon(r) {
  let leaves = ''
  let fruit = ''
  const clumps = [[1500, 250, 118], [1390, 205, 82], [1580, 150, 100], [1330, 292, 62], [1450, 345, 74], [1585, 350, 86]]

  for (const [cx, cy, rad] of clumps) {
    for (let i = 0; i < 16; i++) {
      const a = r() * 6.283
      const d = Math.sqrt(r()) * rad

      leaves += `<ellipse cx="${r1(cx + d * Math.cos(a))}" cy="${r1(cy + d * Math.sin(a) * 0.7)}" rx="${r1(20 + r() * 18)}" ry="${r1(11 + r() * 8)}" transform="rotate(${Math.round(r() * 180)} ${r1(cx + d * Math.cos(a))} ${r1(cy + d * Math.sin(a) * 0.7)})" fill="${P.leaf[Math.floor(r() * 3)]}"/>`
    }
  }
  for (const [x, y] of [[1352, 318], [1404, 246], [1448, 380], [1476, 196], [1512, 306], [1548, 222], [1566, 394], [1430, 296], [1310, 262]]) {
    fruit += `<path d="M${x} ${y - 24}v10" stroke="${P.trunk}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="17" fill="${P.fruit}"/><circle cx="${x - 5}" cy="${y - 5}" r="5" fill="${P.fruitHi}" opacity=".75"/><path d="M${x - 11} ${y - 14}Q${x} ${y - 6} ${x + 11} ${y - 14}Q${x} ${y - 20} ${x - 11} ${y - 14}Z" fill="${P.leaf[2]}"/>`
  }

  return `<path d="M1548 920 C1530 760 1580 640 1530 500 C1500 410 1510 330 1480 270 M1532 520 C1470 470 1420 380 1360 330 M1520 420 C1560 340 1560 260 1600 200 M1495 340 C1450 290 1420 260 1390 215" stroke="${P.trunk}" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M1546 920 C1528 760 1578 640 1528 500" stroke="${P.trunk}" stroke-width="34" fill="none" stroke-linecap="round"/><g class="sway">${leaves}${fruit}</g>`
}

export function buildScene() {
  const r = rng(NIGHT ? 71 : 17)

  const defs = vgrad('sky', P.sky) + vgrad('ground', [[0, P.ground[0]], [1, P.ground[1]]]) + vgrad('water', [[0, P.water[0]], [1, P.water[1]]]) + rgrad('halo', P.halo, 0.6) + rgrad('mist', P.mist, P.mistO) + rgrad('smk', NIGHT ? '#9aa8d4' : '#fffaf2', 0.95) + (NIGHT ? rgrad('lampg', '#ffae4a', 0.42) + rgrad('ffg', '#d8ff7a', 0.8) : '')

  const css = `
.sway{animation:sway 7s ease-in-out infinite alternate;transform-origin:1500px 300px}
.noren{animation:noren 3.4s ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.smoke{animation:smoke 9s ease-out infinite;animation-delay:var(--l,0s);transform-box:fill-box;transform-origin:center}
.mist{animation:mist var(--d,60s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.rip{animation:rip var(--d,5s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.koi{animation:koi var(--d,16s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.fly{animation:fly var(--d,26s) linear infinite;animation-delay:var(--l,0s)}
.wing{animation:wing .5s ease-in-out infinite alternate}
.leafy{animation:leafy var(--d,18s) linear infinite;animation-delay:var(--l,0s);transform-box:fill-box;transform-origin:center}
.lamp{animation:lamp 3.2s ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.tw{animation:tw var(--d,4s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.ff{animation:ff var(--d,9s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.blink{animation:blink var(--d,3s) ease-in-out infinite;animation-delay:var(--l,0s)}
@keyframes sway{from{transform:rotate(-.8deg)}to{transform:rotate(1deg)}}
@keyframes noren{from{transform:skewX(-4deg)}to{transform:skewX(5deg)}}
@keyframes smoke{0%{transform:translate(0,0) scale(.4);opacity:0}15%{opacity:.75}100%{transform:translate(70px,-190px) scale(2.6);opacity:0}}
@keyframes mist{from{transform:translateX(-90px)}to{transform:translateX(110px)}}
@keyframes rip{from{transform:translateX(-14px);opacity:.15}to{transform:translateX(16px);opacity:.7}}
@keyframes koi{from{transform:translate(0,0)}to{transform:translate(var(--x,90px),var(--y,-26px))}}
@keyframes fly{from{transform:translate(-120px,0)}50%{transform:translate(820px,50px)}to{transform:translate(1760px,-30px)}}
@keyframes wing{from{transform:scaleY(1)}to{transform:scaleY(-.5)}}
@keyframes leafy{0%{transform:translate(0,0) rotate(0);opacity:0}8%{opacity:1}80%{opacity:1}100%{transform:translate(-260px,620px) rotate(520deg);opacity:0}}
@keyframes lamp{from{opacity:.75}to{opacity:1}}
@keyframes tw{from{opacity:.2}to{opacity:1}}
@keyframes ff{0%{transform:translate(0,0)}33%{transform:translate(34px,-30px)}66%{transform:translate(-22px,-12px)}100%{transform:translate(18px,28px)}}
@keyframes blink{0%,100%{opacity:.15}45%,60%{opacity:1}}
@media (prefers-reduced-motion:reduce){.sway,.noren,.smoke,.mist,.rip,.koi,.fly,.wing,.leafy,.lamp,.tw,.ff,.blink{animation:none}}
`

  let stars = ''

  if (NIGHT) {
    for (let i = 0; i < 120; i++) {
      const x = r1(r() * W)
      const y = r1(r() * 430)
      const rad = r1(0.7 + r() * 1.5)

      stars += i % 3 === 0 ? `<circle class="tw" style="--d:${r1(2 + r() * 4)}s;--l:${r1(-r() * 4)}s" cx="${x}" cy="${y}" r="${rad}" fill="#fff"/>` : `<circle cx="${x}" cy="${y}" r="${rad}" fill="#dfe6ff" opacity="${r1(0.3 + r() * 0.5)}"/>`
    }
  }

  const orb = NIGHT
    ? `<circle cx="1120" cy="170" r="190" fill="url(#halo)" opacity=".6"/><circle cx="1120" cy="170" r="62" fill="${P.orb}"/><g fill="#d8d3b6" opacity=".55"><circle cx="1098" cy="152" r="13"/><circle cx="1142" cy="188" r="9"/><circle cx="1136" cy="146" r="6"/></g>`
    : `<circle cx="1060" cy="250" r="280" fill="url(#halo)"/><circle cx="1060" cy="250" r="74" fill="${P.orb}"/>`

  const mountain = `<path d="M60 600 Q360 470 505 268 Q530 238 552 252 Q570 240 592 256 Q760 480 1100 600 Z" fill="${P.mountain}"/><path d="M455 335 Q490 288 505 268 Q530 238 552 252 Q570 240 592 256 Q620 296 652 338 L616 322 L596 356 L566 318 L536 362 L514 320 L486 346 Z" fill="${P.snow}"/>`

  const mist = (x, y, rx, ry, d, l) => `<g class="mist" style="--d:${d}s;--l:${l}s"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#mist)"/></g>`

  const far = ridgeAt(520, 34, 190, 1.2)
  const mid = ridgeAt(566, 30, 150, 4.0)
  let trees = ''

  for (let i = 0; i < 46; i++) {
    const x = i < 24 ? -10 + r() * 520 : 1060 + r() * 560

    trees += pine(x, mid(x) + 8 + r() * 14, 0.5 + r() * 0.55)
  }

  let ripples = ''
  // The stream's left and right edges by height, to keep ripples and fireflies over water.
  const edge = [[596, 986, 1032], [650, 950, 1074], [700, 956, 1122], [750, 934, 1180], [800, 868, 1262], [850, 806, 1346], [900, 756, 1420]]

  for (let i = 0; i < 34; i++) {
    const [y, left, right] = edge[1 + Math.floor(r() * 6)]
    const yy = r1(y - r() * 40)
    const len = 18 + r() * 54
    const x = r1(left + 30 + r() * Math.max(10, right - left - 60 - len))

    ripples += `<g class="rip" style="--d:${r1(3 + r() * 4)}s;--l:${r1(-r() * 5)}s"><path d="M${x} ${yy}h${r1(len)}" stroke="${P.ripple}" stroke-width="2.6" stroke-linecap="round"/></g>`
  }

  const stream = 'M988 590 C1004 632 942 656 952 706 C966 764 830 810 750 920 L1430 920 C1340 806 1188 770 1126 704 C1086 662 1046 632 1032 590 Z'
  let stones = ''

  for (let i = 1; i < edge.length - 1; i++) {
    for (const side of [1, 2]) {
      for (let k = 0; k < 3; k++) {
        const t = k / 3
        const y = edge[i][0] + (edge[i + 1][0] - edge[i][0]) * t
        const x = edge[i][side] + (edge[i + 1][side] - edge[i][side]) * t + (side === 1 ? -8 : 8) * r()
        const s = (y - 560) / 18

        stones += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(s * (0.7 + r() * 0.7))}" ry="${r1(s * 0.45)}" fill="${r() > 0.5 ? P.stone : P.bank}"/>`
      }
    }
  }

  const koi = (x, y, s, c, d, l, dx, dy) => `<g class="koi" style="--d:${d}s;--l:${l}s;--x:${dx}px;--y:${dy}px"><g transform="translate(${x} ${y}) scale(${s}) rotate(${dx > 0 ? -14 : 166})" opacity=".85"><path d="M26 0 Q8 -13 -16 -4 L-30 -12 Q-24 0 -30 12 L-16 4 Q8 13 26 0 Z" fill="${c}"/><ellipse cx="6" cy="-2" rx="9" ry="5" fill="#fff6ec" opacity=".7"/></g></g>`

  let grass = ''

  for (let i = 0; i < 90; i++) {
    const x = i % 2 === 0 ? r() * 720 : 1380 + r() * 220
    const y = 780 + r() * 130
    const h = 14 + r() * 26

    grass += `M${r1(x)} ${r1(y)}q${r1(-4 + r() * 8)} ${r1(-h * 0.7)} ${r1(-10 + r() * 20)} ${r1(-h)}`
  }

  let reeds = ''

  for (const [x, y] of [[790, 890], [815, 872], [770, 905], [1362, 862], [1392, 884], [936, 742]]) {
    reeds += `<path d="M${x} ${y}q4 -36 -8 -70M${x + 8} ${y}q8 -30 20 -52M${x - 8} ${y}q-6 -28 -22 -44" stroke="${P.grass}" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="${x - 8}" cy="${y - 70}" rx="4" ry="11" fill="${P.woodHi}"/>`
  }

  let smoke = ''

  for (const [x, y, base] of [[150, 484, 0], [1500, 452, -3]]) {
    for (let i = 0; i < 5; i++) {
      smoke += `<circle class="smoke" style="--l:${r1(base - i * 1.8)}s" cx="${x}" cy="${y}" r="22" fill="url(#smk)"/>`
    }
  }

  let life = ''

  if (NIGHT) {
    for (let i = 0; i < 26; i++) {
      const x = r1(i < 18 ? 700 + r() * 760 : 40 + r() * 560)
      const y = r1(620 + r() * 240)

      life += `<g class="ff" style="--d:${r1(7 + r() * 8)}s;--l:${r1(-r() * 9)}s"><g class="blink" style="--d:${r1(2 + r() * 3)}s;--l:${r1(-r() * 3)}s"><circle cx="${x}" cy="${y}" r="13" fill="url(#ffg)"/><circle cx="${x}" cy="${y}" r="2.6" fill="#f4ffb8"/></g></g>`
    }
  } else {
    const swallow = (y, s, d, l) => `<g class="fly" style="--d:${d}s;--l:${l}s"><g transform="translate(0 ${y}) scale(${s})"><g class="wing"><path d="M0 0 Q-14 -18 -36 -20 Q-20 -8 -12 2 Z M0 0 Q4 -20 20 -28 Q14 -10 10 2 Z" fill="#2c3a52"/></g><path d="M-18 4 Q0 -6 22 0 Q12 8 0 8 L-34 14 L-20 6 L-36 0 Z" fill="#2c3a52"/><circle cx="16" cy="3" r="3.4" fill="#d4603c"/></g></g>`

    life = swallow(210, 1, 24, -4) + swallow(250, 0.7, 29, -9) + swallow(150, 0.55, 34, -21)
  }

  let falling = ''

  for (let i = 0; i < 9; i++) {
    const x = r1(1360 + r() * 240)
    const y = r1(220 + r() * 160)

    falling += `<g class="leafy" style="--d:${r1(14 + r() * 14)}s;--l:${r1(-r() * 26)}s"><ellipse cx="${x}" cy="${y}" rx="9" ry="4.5" fill="${i % 3 === 0 ? P.fruit : P.leaf[1]}"/></g>`
  }

  const body =
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>` +
    stars +
    orb +
    mountain +
    mist(420, 470, 520, 46, 70, 0) + mist(1180, 420, 420, 34, 90, -30) +
    ridge(far, P.far) +
    mist(900, 548, 640, 40, 80, -20) +
    pagoda(1262, far(1262) + 18) +
    ridge(mid, P.mid) +
    trees +
    ridge(ridgeAt(606, 12, 220, 2.4), 'url(#ground)') +
    mist(260, 596, 420, 26, 55, -10) +
    `<path d="${stream}" fill="url(#water)"/><path d="${stream}" fill="none" stroke="${P.bank}" stroke-width="7"/>` +
    ripples +
    koi(1050, 842, 1.25, '#f0712c', 18, -3, 110, -30) + koi(1190, 868, 0.95, '#f4efe4', 22, -11, -120, -22) + koi(990, 880, 0.8, '#e2402c', 15, -7, 70, -18) +
    stones +
    house(490, 662, 196, 98) +
    house(1448, 668, 214, 108) +
    house(232, 756, 316, 148) +
    smoke +
    stoneLantern(668, 774) +
    bridge() +
    `<path d="${grass}" stroke="${P.grass}" stroke-width="3.4" fill="none" stroke-linecap="round"/>` +
    reeds +
    persimmon(r) +
    falling +
    life

  return svg(defs, css, body)
}
