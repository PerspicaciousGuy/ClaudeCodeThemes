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

function person(x, base, k, color) {
  return `<g transform="translate(${x} ${base}) scale(${k})"><path d="M-9 0v-26M9 0v-26" stroke="#1a1626" stroke-width="10" stroke-linecap="round"/><path d="M-22 -22q2 -58 22 -58q20 0 22 58z" fill="${color}"/><circle cy="-92" r="15" fill="#e8b893"/><path d="M-16 -96q16 -28 32 0z" fill="${color}"/><circle cy="-113" r="6" fill="#fff"/></g>`
}

// A wooden stall with a striped awning, a lit counter and goods.
function stall(x, base, stripe, goods) {
  let awning = ''

  for (let i = 0; i < 8; i++) awning += `<path d="M${x - 12 + i * 33} ${base - 176}h33v34q-16 20 -33 0z" fill="${i % 2 ? '#f4ead8' : stripe}"/>`

  return (
    `<rect x="${x}" y="${base - 170}" width="240" height="170" fill="#3a2418"/><rect x="${x + 14}" y="${base - 140}" width="212" height="86" fill="url(#warm)"/>` +
    `<path d="M${x - 24} ${base - 176}L${x + 120} ${base - 250}L${x + 264} ${base - 176}Z" fill="#5a3a28"/><path d="M${x - 24} ${base - 176}L${x + 120} ${base - 250}L${x + 264} ${base - 176}L${x + 236} ${base - 178}L${x + 120} ${base - 232}L${x + 4} ${base - 178}Z" fill="#eef3ff"/>` +
    awning +
    goods.map((c, i) => `<circle cx="${x + 34 + i * 34}" cy="${base - 68}" r="13" fill="${c}"/>`).join('') +
    `<rect x="${x - 8}" y="${base - 54}" width="256" height="16" rx="4" fill="#7a5034"/><rect x="${x + 8}" y="${base - 38}" width="224" height="38" fill="#4a2e1e"/>` +
    lights(x - 12, base - 176, x + 252, base - 176, 10, 9)
  )
}

export function buildScene() {
  const r = rng(624)
  let stars = ''
  let town = ''

  for (let i = 0; i < 130; i++) stars += `<circle class="tw" style="--d:${r1(2 + r() * 4)}s;--l:${r1(-r() * 5)}s" cx="${r1(r() * W)}" cy="${r1(r() * 360)}" r="${r1(0.6 + r() * 1.3)}" fill="#fff"/>`

  for (let x = -20; x < W; ) {
    const w = r1(100 + r() * 90)
    const h = r1(150 + r() * 130)
    const top = r1(620 - h)

    town += `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${r() < 0.5 ? '#241d3c' : '#2c2244'}"/><path d="M${x - 8} ${top}L${r1(x + w / 2)} ${r1(top - 50 - r() * 40)}L${r1(x + w + 8)} ${top}Z" fill="#bcc8e8"/>`

    for (let wy = top + 24; wy < 560; wy += 44) {
      for (let wx = x + 18; wx < x + w - 24; wx += 36) {
        if (r() < 0.55) town += `<rect x="${r1(wx)}" y="${r1(wy)}" width="16" height="22" rx="2" fill="${r() < 0.8 ? '#ffcf74' : '#ff9a5a'}"/>`
      }
    }

    x = r1(x + w + 6)
  }

  let cabins = ''

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2

    cabins += `<path d="M0 0L${r1(Math.cos(a) * 130)} ${r1(Math.sin(a) * 130)}" stroke="#d8b46a" stroke-width="4"/><circle cx="${r1(Math.cos(a) * 130)}" cy="${r1(Math.sin(a) * 130)}" r="18" fill="${['#ff6a6a', '#ffd257', '#5ad08a', '#62b4ff'][i % 4]}"/>`
  }

  let cobbles = ''

  for (let i = 0; i < 220; i++) cobbles += `<ellipse cx="${r1(r() * W)}" cy="${r1(640 + r() * 250)}" rx="${r1(8 + r() * 14)}" ry="${r1(3 + r() * 4)}" fill="#8a94bc" opacity="${r1(0.2 + r() * 0.3)}"/>`

  const body =
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>` + stars +
    `<circle cx="180" cy="120" r="110" fill="url(#moonglow)"/><circle cx="180" cy="120" r="44" fill="#f4f1de"/>` +
    town +
    `<rect x="760" y="140" width="110" height="480" fill="#31264a"/><path d="M746 140L815 20L884 140Z" fill="#bcc8e8"/><circle cx="815" cy="210" r="38" fill="#fff1c8" stroke="#8a6a3a" stroke-width="6"/><path d="M815 210v-26" stroke="#332" stroke-width="5"/><g class="hand"><path d="M815 210h22" stroke="#332" stroke-width="4"/></g>` +
    `<g transform="translate(1390 420)"><path d="M0 0L-80 210M0 0L80 210" stroke="#6a5a8a" stroke-width="12"/><g class="spin"><circle r="130" fill="none" stroke="#d8b46a" stroke-width="7"/>${cabins}</g><circle r="16" fill="#ffd257"/></g>` +
    `<path d="M0 620H1600V900H0Z" fill="#3c4470"/><path d="M0 620Q400 600 800 626T1600 616V650H0Z" fill="#dfe6fb"/>` + cobbles +
    `<ellipse cx="800" cy="720" rx="720" ry="150" fill="url(#pool)"/>` +
    lights(0, 250, 520, 300, 50, 22) + lights(520, 300, 1090, 270, 60, 24) + lights(1090, 270, 1600, 290, 50, 22) +
    stall(90, 706, '#c83a3a', ['#d9483a', '#f0a030', '#7ab04a', '#d9483a', '#f0a030', '#c8503a']) +
    stall(430, 690, '#2f7a54', ['#b07848', '#d8a060', '#b07848', '#e8c080', '#b07848', '#d8a060']) +
    stall(1000, 690, '#3a62b0', ['#62b4ff', '#ff8ad0', '#ffd257', '#5ad08a', '#ff5a5a', '#b890ff']) +
    stall(1300, 712, '#c83a3a', ['#e8e0d0', '#c83a3a', '#e8e0d0', '#2f7a54', '#e8e0d0', '#c83a3a']) +
    smoke(520, 520, '#cdd4ee') +
    xmasTree(r, 838, 760, 420, '#1f5a44', '#ffd98a') +
    gift(728, 772, 58, 44, '#c83a3a', '#ffd257') + gift(900, 778, 70, 52, '#3a62b0', '#fff') +
    person(300, 830, 1.1, '#c83a3a') + person(356, 836, 0.75, '#3a7ad0') + person(660, 800, 1, '#2f7a54') + person(1010, 812, 1.05, '#8a4ab0') + person(1060, 816, 1, '#d8862c') + person(1240, 842, 1.15, '#3a62b0') +
    `<g class="stroll">${person(120, 872, 1.2, '#b0405a')}${person(170, 874, 0.8, '#d8862c')}</g>` +
    snow(r, 140, '#eef2ff')

  return svg(
    lgrad('sky', [[0, '#0b0e26'], [0.7, '#2a2456'], [1, '#5a3a66']]) + lgrad('warm', [[0, '#ffd98a'], [1, '#c8702c']]) + rgrad('moonglow', '#f4f1de', 0.4) + rgrad('pool', '#ffb45a', 0.4),
    `.spin{animation:spin 60s linear infinite}
.hand{animation:spin 90s linear infinite;transform-box:view-box;transform-origin:815px 210px}
.stroll{animation:stroll 40s ease-in-out infinite alternate}
@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
@keyframes stroll{from{transform:translateX(0)}to{transform:translateX(340px)}}`,
    ['spin', 'hand', 'stroll'],
    body,
  )
}
