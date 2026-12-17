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

function igloo(x, base, k) {
  return `<g transform="translate(${x} ${base}) scale(${k})"><circle cy="-30" r="190" fill="url(#warm)"/><path d="M-130 0a130 118 0 0 1 260 0z" fill="#e8f2ff"/><path d="M-124 -36Q0 -52 124 -36M-102 -74Q0 -92 102 -74M-58 -105Q0 -118 58 -105M-70 -4v-36M10 -6v-40M82 -4v-34M-36 -44v-36M46 -44v-36M0 -82v-28" fill="none" stroke="#a8c4e8" stroke-width="3"/><path d="M40 0v-30a40 40 0 0 1 80 0v30z" fill="#dce9fb" stroke="#a8c4e8" stroke-width="3"/><path d="M56 0v-26a24 26 0 0 1 48 0v26z" fill="#ffb95a"/></g>`
}

function penguin(x, base, k, delay, hat) {
  return `<g transform="translate(${x} ${base}) scale(${k})"><g class="waddle" style="--l:${delay}s"><ellipse cy="-36" rx="28" ry="38" fill="#141a2e"/><ellipse cy="-30" rx="19" ry="28" fill="#fff"/><circle cy="-74" r="21" fill="#141a2e"/><ellipse cx="-7" cy="-72" rx="8" ry="10" fill="#fff"/><ellipse cx="9" cy="-72" rx="8" ry="10" fill="#fff"/><circle cx="-6" cy="-74" r="3" fill="#111"/><circle cx="8" cy="-74" r="3" fill="#111"/><path d="M-6 -66h14l-7 10z" fill="#ffa832"/><path d="M-26 -48q-18 20 -12 34M26 -48q18 20 12 34" fill="none" stroke="#141a2e" stroke-width="9" stroke-linecap="round"/><ellipse cx="-12" cy="2" rx="12" ry="5" fill="#ffa832"/><ellipse cx="12" cy="2" rx="12" ry="5" fill="#ffa832"/><path d="M-20 -55q20 10 40 0" fill="none" stroke="${hat}" stroke-width="8" stroke-linecap="round"/><path d="M-18 -88q18 -34 36 0z" fill="${hat}"/><circle cy="-108" r="7" fill="#fff"/></g></g>`
}

export function buildScene() {
  const r = rng(90)
  let stars = ''
  let glints = ''
  let curtains = ''

  for (let i = 0; i < 220; i++) stars += `<circle${i % 4 ? '' : ` class="tw" style="--d:${r1(2 + r() * 4)}s;--l:${r1(-r() * 5)}s"`} cx="${r1(r() * W)}" cy="${r1(r() * 540)}" r="${r1(0.5 + r() * 1.4)}" fill="#eef6ff"/>`

  // Hanging curtains of aurora, each a soft vertical band.
  for (let i = 0; i < 46; i++) {
    const x = r1(40 + i * 34)
    const top = r1(80 + Math.sin(i * 0.31) * 90 + r() * 30)
    const col = i % 9 < 6 ? 'au1' : 'au2'

    curtains += `<rect class="ray" style="--d:${r1(5 + r() * 6)}s;--l:${r1(-r() * 9)}s" x="${x}" y="${top}" width="30" height="${r1(180 + r() * 150)}" rx="15" fill="url(#${col})"/>`
  }

  for (let i = 0; i < 50; i++) glints += `<circle class="tw" style="--d:${r1(1.5 + r() * 3)}s;--l:${r1(-r() * 3)}s" cx="${r1(r() * W)}" cy="${r1(640 + r() * 250)}" r="${r1(1 + r() * 1.5)}" fill="#fff"/>`

  const floe = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="bobble"><path d="M-70 0l24 -26h70l40 26l-30 14h-76z" fill="#dce9fb"/><path d="M-70 0l42 14h76l30 -14" fill="none" stroke="#8fb0d8" stroke-width="4"/></g></g>`

  const body =
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>` + stars +
    `<g class="sway">${curtains}</g>` +
    `<circle cx="220" cy="150" r="120" fill="url(#moonglow)"/><circle cx="220" cy="150" r="40" fill="#f4f6e8"/>` +
    `<path d="M0 560L150 420L250 500L400 360L560 520L760 450L920 560H1100L1260 430L1400 510L1500 420L1600 480V640H0Z" fill="#33548a"/>` +
    `<path d="M400 360L346 412L390 402L420 424L462 420ZM150 420L112 456L146 450L166 468L196 452ZM1260 430L1222 464L1254 458L1280 474L1308 460Z" fill="#dfeaff"/>` +
    `<rect y="560" width="${W}" height="100" fill="url(#sea)"/>` + floe(720, 600, 0.8) + floe(1000, 626, 0.6) + floe(520, 634, 0.5) +
    `<path d="M0 640Q300 600 620 650T1180 636T1600 650V900H0Z" fill="#bcd2f2"/>` +
    igloo(290, 720, 1.15) + igloo(1310, 700, 0.95) + igloo(1070, 668, 0.55) +
    `<path d="M0 740Q400 700 800 752T1600 730V900H0Z" fill="#e4efff"/>` +
    xmasTree(r, 790, 790, 300, '#1c5a50', '#cfe8ff') +
    gift(668, 800, 56, 44, '#d93a4a', '#ffd257') + gift(864, 806, 68, 52, '#3a7ad0', '#fff') +
    penguin(560, 840, 1.1, 0, '#d93a4a') + penguin(640, 866, 0.75, -0.4, '#3f9a5a') + penguin(980, 850, 1.2, -0.7, '#3a7ad0') + penguin(1060, 868, 0.8, -1, '#d93a4a') + penguin(1440, 822, 1, -0.2, '#b060c8') +
    `<g class="slide"><g transform="translate(0 872)"><ellipse rx="44" ry="20" cy="-18" fill="#141a2e"/><ellipse rx="34" ry="11" cy="-10" fill="#fff"/><circle cx="44" cy="-26" r="17" fill="#141a2e"/><circle cx="50" cy="-30" r="3" fill="#fff"/><path d="M58 -24l16 4l-16 6z" fill="#ffa832"/></g></g>` +
    glints + snow(r, 90, '#fff')

  return svg(
    lgrad('sky', [[0, '#040a1e'], [0.6, '#0e2448'], [1, '#2a4a7a']]) + lgrad('sea', [[0, '#1a3a66'], [1, '#0e2448']]) +
      `<linearGradient id="au1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4af0b0" stop-opacity="0"/><stop offset=".7" stop-color="#4af0b0" stop-opacity=".34"/><stop offset="1" stop-color="#4af0b0" stop-opacity="0"/></linearGradient><linearGradient id="au2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b47aff" stop-opacity="0"/><stop offset=".6" stop-color="#b47aff" stop-opacity=".3"/><stop offset="1" stop-color="#b47aff" stop-opacity="0"/></linearGradient>` +
      rgrad('warm', '#ffb95a', 0.28) + rgrad('moonglow', '#f4f6e8', 0.4),
    `.ray{animation:tw var(--d,7s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.sway{animation:sway 24s ease-in-out infinite alternate}
.waddle{animation:waddle .9s ease-in-out infinite alternate;animation-delay:var(--l,0s);transform-box:fill-box;transform-origin:50% 100%}
.bobble{animation:bobble 5s ease-in-out infinite alternate}
.slide{animation:slide 16s linear infinite}
@keyframes sway{from{transform:translateX(-36px)}to{transform:translateX(36px)}}
@keyframes waddle{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}
@keyframes bobble{from{transform:translateY(-3px)}to{transform:translateY(5px)}}
@keyframes slide{0%{transform:translateX(-120px)}100%{transform:translateX(1760px)}}`,
    ['ray', 'sway', 'waddle', 'bobble', 'slide'],
    body,
  )
}
