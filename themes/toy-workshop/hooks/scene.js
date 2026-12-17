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

function elf(x, base, k, coat, delay) {
  return `<g transform="translate(${x} ${base}) scale(${k})"><path d="M-10 0v-28M10 0v-28" stroke="#c83a3a" stroke-width="10" stroke-linecap="round"/><path d="M-22 -24L-14 -70H14L22 -24Z" fill="${coat}"/><circle cy="-88" r="17" fill="#f0c4a0"/><path d="M-20 -92l-10 -8l14 -2zM20 -92l10 -8l-14 -2z" fill="#f0c4a0"/><path d="M-18 -98Q0 -112 18 -98L34 -130Q4 -126 -18 -98Z" fill="${coat}"/><circle cx="34" cy="-130" r="6" fill="#ffd257"/><circle cx="-6" cy="-90" r="2.5" fill="#222"/><circle cx="6" cy="-90" r="2.5" fill="#222"/><g class="tap" style="--l:${delay}s"><path d="M10 -60L40 -50" stroke="${coat}" stroke-width="9" stroke-linecap="round"/><path d="M40 -50l14 -22M46 -76l18 10" stroke="#8a8f9c" stroke-width="7" stroke-linecap="round"/></g></g>`
}

function toy(r, x, base) {
  const c = ['#d93a4a', '#3a7ad0', '#3f9a5a', '#ffd257', '#b060c8', '#f08a2c']
  const a = c[Math.floor(r() * 6)]
  const b = c[Math.floor(r() * 6)]
  const kind = Math.floor(r() * 5)

  if (kind === 0) return `<circle cx="${x}" cy="${base - 18}" r="18" fill="${a}"/><path d="M${x - 18} ${base - 18}q18 10 36 0" fill="none" stroke="${b}" stroke-width="6"/>`
  if (kind === 1) return `<rect x="${x - 18}" y="${base - 30}" width="30" height="30" fill="${a}"/><rect x="${x - 6}" y="${base - 54}" width="24" height="24" fill="${b}"/>`
  if (kind === 2) return `<circle cx="${x}" cy="${base - 16}" r="17" fill="#b8804a"/><circle cx="${x}" cy="${base - 40}" r="13" fill="#b8804a"/><circle cx="${x - 10}" cy="${base - 50}" r="6" fill="#b8804a"/><circle cx="${x + 10}" cy="${base - 50}" r="6" fill="#b8804a"/><circle cx="${x - 5}" cy="${base - 42}" r="2" fill="#222"/><circle cx="${x + 5}" cy="${base - 42}" r="2" fill="#222"/>`
  if (kind === 3) return gift(x - 20, base, 40, 36, a, '#fff4dc')

  return `<path d="M${x - 24} ${base - 14}h48l-8 -16h-22z" fill="${a}"/><circle cx="${x - 13}" cy="${base - 8}" r="8" fill="#2a2a36"/><circle cx="${x + 13}" cy="${base - 8}" r="8" fill="#2a2a36"/>`
}

function gear(x, y, rad, cls, color) {
  let teeth = ''

  for (let i = 0; i < 12; i++) teeth += `<rect x="-6" y="${-rad - 9}" width="12" height="14" transform="rotate(${i * 30})" fill="${color}"/>`

  return `<g transform="translate(${x} ${y})"><g class="${cls}">${teeth}<circle r="${rad}" fill="${color}"/><circle r="${r1(rad * 0.35)}" fill="#3a2418"/></g></g>`
}

export function buildScene() {
  const r = rng(2412)
  let boards = ''
  let shelves = ''
  let belt = ''

  for (let x = 0; x < W; x += 80) boards += `<path d="M${x} 0V900" stroke="#2a170e" stroke-width="4" opacity=".55"/>`

  for (const [sx, sy, w] of [[60, 190, 430], [60, 330, 430], [1110, 190, 430], [1110, 330, 430]]) {
    shelves += `<rect x="${sx}" y="${sy}" width="${w}" height="16" rx="4" fill="#9a6a3c"/>`
    for (let x = sx + 40; x < sx + w - 20; x += 66) shelves += toy(r, x, sy)
  }

  // Parcels riding the belt, spaced so the loop never shows a join.
  for (let i = 0; i < 8; i++) belt += `<g class="ride" style="--l:${-i * 3}s">${gift(0, 648, 56 + (i % 3) * 10, 40 + (i % 2) * 16, ['#d93a4a', '#3a7ad0', '#3f9a5a', '#b060c8'][i % 4], '#ffd257')}</g>`

  let rollers = ''

  for (let x = 230; x <= 1370; x += 95) rollers += `<g transform="translate(${x} 674)"><g class="turn"><circle r="20" fill="#7a8090"/><path d="M-20 0H20M0 -20V20" stroke="#3a3e4a" stroke-width="5"/></g></g>`

  const body =
    `<rect width="${W}" height="${H}" fill="url(#wood)"/>` + boards +
    // a round window with snow beyond
    `<circle cx="800" cy="240" r="150" fill="url(#night)"/><circle cx="860" cy="190" r="28" fill="#f4f1de"/><path d="M662 300q70 -46 138 -12t140 -20q-30 122 -140 122t-138 -90z" fill="#cdd8f4"/>` +
    [[720, 200], [760, 290], [880, 270], [820, 150], [700, 260], [900, 240], [780, 230]].map(([x, y], i) => `<circle class="tw" style="--l:${r1(-i * 0.7)}s" cx="${x}" cy="${y}" r="3" fill="#fff"/>`).join('') +
    `<circle cx="800" cy="240" r="150" fill="none" stroke="#b8834a" stroke-width="20"/><path d="M800 90V390M650 240H950" stroke="#b8834a" stroke-width="9"/>` +
    gear(570, 160, 46, 'turn', '#c9a14a') + gear(636, 214, 30, 'back', '#a8823a') + gear(1030, 160, 46, 'back', '#c9a14a') +
    shelves +
    lights(0, 40, 530, 40, 46, 20) + lights(530, 40, 1070, 40, 46, 20) + lights(1070, 40, 1600, 40, 46, 20) +
    `<circle cx="800" cy="560" r="560" fill="url(#lamp)"/>` +
    `<rect x="200" y="648" width="1200" height="52" rx="26" fill="#3a3e4a"/>` + rollers + belt +
    [[120, '#8a3a2e', 232], [1360, '#2f6a4a', 1360]].map(([x, c, mouth]) => `<rect x="${x}" y="520" width="120" height="190" rx="12" fill="${c}"/><rect x="${x + 14}" y="508" width="92" height="20" rx="6" fill="#c9a14a"/><circle cx="${x + 36}" cy="558" r="15" fill="#f4ead8"/><path d="M${x + 36} 558l8 -8" stroke="#3a2416" stroke-width="4"/><circle class="tw" style="--d:1s" cx="${x + 84}" cy="558" r="9" fill="#ffd257"/><rect x="${mouth - 8}" y="584" width="16" height="68" rx="6" fill="#140a08"/><path d="M${x + 22} 670h76M${x + 22} 688h76" stroke="#c9a14a" stroke-width="5"/>`).join('') +
    `<rect y="740" width="${W}" height="160" fill="#4a2c1a"/><rect y="740" width="${W}" height="12" fill="#6a4226"/>` +
    elf(340, 860, 1.3, '#2f8a54', 0) + elf(640, 872, 1.15, '#c83a3a', -0.2) + elf(1000, 866, 1.25, '#2f8a54', -0.35) + elf(1270, 872, 1.1, '#3a62b0', -0.1) +
    // workbench things
    [430, 520, 760, 850, 1100, 1450, 130].map(x => toy(r, x, 852)).join('') +
    `<g class="rock"><g transform="translate(1520 850)"><path d="M-60 0q60 34 120 0" fill="none" stroke="#c83a3a" stroke-width="9" stroke-linecap="round"/><path d="M-30 10l8 -44h46l12 44M12 -34l18 -36l20 8l-8 14h-14" fill="none" stroke="#e8c890" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/></g></g>`

  return svg(
    lgrad('wood', [[0, '#2e1a14'], [1, '#5a3420']]) + lgrad('night', [[0, '#0a1234'], [1, '#33427a']]) + rgrad('lamp', '#ffc86a', 0.22),
    `.turn{animation:turn 8s linear infinite}
.back{animation:turn 6s linear infinite reverse}
.ride{animation:ride 24s linear infinite;animation-delay:var(--l,0s)}
.tap{animation:tap .7s ease-in-out infinite alternate;animation-delay:var(--l,0s);transform-box:fill-box;transform-origin:0 100%}
.rock{animation:rock 2.4s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 100%}
@keyframes turn{from{transform:rotate(0)}to{transform:rotate(360deg)}}
@keyframes ride{0%{transform:translateX(200px);opacity:0}5%,93%{opacity:1}100%{transform:translateX(1340px);opacity:0}}
@keyframes tap{from{transform:rotate(-22deg)}to{transform:rotate(14deg)}}
@keyframes rock{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}`,
    ['turn', 'back', 'ride', 'tap', 'rock'],
    body,
  )
}
