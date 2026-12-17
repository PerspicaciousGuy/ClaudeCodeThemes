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

function skater(k, coat, scarf) {
  return `<g transform="scale(${k})"><path d="M-6 -30L-18 -2M6 -30L20 -6" stroke="#2a3452" stroke-width="10" stroke-linecap="round"/><path d="M-30 0h24M10 -4h24" stroke="#dfe8ff" stroke-width="4" stroke-linecap="round"/><path d="M-18 -28Q-14 -76 4 -78Q22 -76 18 -30Z" fill="${coat}"/><path d="M-8 -66L-36 -50M12 -66L40 -76" stroke="${coat}" stroke-width="9" stroke-linecap="round"/><circle cx="4" cy="-92" r="13" fill="#f0c4a0"/><path d="M-10 -96q14 -28 28 0z" fill="${scarf}"/><circle cx="4" cy="-112" r="5" fill="#fff"/><path d="M-8 -80q12 8 24 0M-8 -79l-18 10" fill="none" stroke="${scarf}" stroke-width="7" stroke-linecap="round"/></g>`
}

export function buildScene() {
  const r = rng(114)
  let woods = ''
  let marks = ''
  let stars = ''

  for (let i = 0; i < 70; i++) stars += `<circle class="tw" style="--d:${r1(2 + r() * 4)}s;--l:${r1(-r() * 5)}s" cx="${r1(r() * W)}" cy="${r1(r() * 260)}" r="${r1(0.8 + r() * 1.4)}" fill="#fff"/>`

  for (let i = 0; i < 90; i++) {
    const x = r1(i * 18 + r() * 16)
    const y = r1(500 + Math.sin(i * 0.22) * 22 + r() * 16)
    const h = r1(46 + r() * 80)

    woods += `<path d="M${x} ${r1(y - h)}l${r1(h * 0.27)} ${h}h${r1(-h * 0.54)}z" fill="${['#1f3a5a', '#27466a', '#1a3250'][i % 3]}"/>`
    if (i % 2 === 0) woods += `<path d="M${x} ${r1(y - h)}l${r1(h * 0.1)} ${r1(h * 0.36)}l${r1(-h * 0.1)} ${r1(-h * 0.07)}l${r1(-h * 0.1)} ${r1(h * 0.07)}z" fill="#dfe8ff"/>`
  }

  for (let i = 0; i < 40; i++) marks += `<path d="M${r1(200 + r() * 1200)} ${r1(660 + r() * 190)}q${r1(40 + r() * 80)} ${r1((r() - 0.5) * 50)} ${r1(110 + r() * 120)} ${r1((r() - 0.5) * 20)}" fill="none" stroke="#fff" stroke-width="1.6" opacity="${r1(0.3 + r() * 0.4)}"/>`

  const lamp = x => `<path d="M${x} 640V500" stroke="#2a2436" stroke-width="8"/><circle cx="${x}" cy="486" r="64" fill="url(#glow)"/><rect x="${x - 13}" y="470" width="26" height="32" rx="6" fill="#ffd978" stroke="#2a2436" stroke-width="5"/>`
  const glide = (name, k, coat, scarf, y) => `<g class="${name}"><g transform="translate(0 ${y})"><ellipse cy="4" rx="${r1(34 * k)}" ry="6" fill="#4a6a9a" opacity=".4"/>${skater(k, coat, scarf)}</g></g>`

  const body =
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>` + stars +
    `<circle cx="1300" cy="140" r="150" fill="url(#moonglow)"/><circle cx="1300" cy="140" r="52" fill="#fff6e0"/>` +
    `<path d="M0 480L220 300L400 450L640 260L900 470L1120 330L1380 460L1600 350V600H0Z" fill="#46609a"/>` +
    `<path d="M640 260L574 332L626 318L654 344L712 322ZM220 300L172 340L214 332L238 354L278 348ZM1120 330L1072 372L1114 362L1140 384L1182 374Z" fill="#eaf1ff"/>` +
    woods +
    // a cabin selling something warm
    `<rect x="120" y="500" width="190" height="110" fill="#6a3a2a"/><path d="M98 504L215 424L332 504Z" fill="#eef3ff"/><rect x="150" y="530" width="60" height="46" fill="#ffd978"/><rect x="240" y="530" width="44" height="80" fill="#3a2016"/>` + smoke(280, 440, '#cdd8f0') +
    lights(120, 508, 310, 508, 10, 9) +
    `<path d="M0 560Q400 610 800 586T1600 570V900H0Z" fill="#dce7fb"/>` +
    `<ellipse cx="800" cy="750" rx="720" ry="150" fill="url(#ice)" stroke="#f4f8ff" stroke-width="16"/>` +
    `<g opacity=".25" fill="#fff6e0"><ellipse cx="1300" cy="676" rx="60" ry="8"/><ellipse cx="1300" cy="702" rx="40" ry="6"/><ellipse cx="1300" cy="726" rx="24" ry="5"/></g>` + marks +
    lamp(390) + lamp(1220) + lights(390, 500, 805, 470, 40, 18) + lights(805, 470, 1220, 500, 40, 18) + `<path d="M805 640V470" stroke="#2a2436" stroke-width="8"/>` +
    xmasTree(r, 1450, 660, 230, '#1f5a48', '#fff') +
    glide('g1', 0.9, '#c83a4a', '#ffd257', 690) +
    glide('g2', 1.05, '#2f7a5a', '#ff8a5a', 750) +
    glide('g3', 0.7, '#7a4ab0', '#8fe0ff', 668) +
    glide('g4', 1.25, '#3a62b0', '#ff5a7a', 830) +
    glide('g5', 0.8, '#d8862c', '#fff', 800) +
    `<g fill="#fff"><ellipse cx="80" cy="880" rx="240" ry="60"/><ellipse cx="1540" cy="884" rx="220" ry="66"/></g>` +
    snow(r, 90, '#fff')

  return svg(
    lgrad('sky', [[0, '#1b2350'], [0.5, '#6a5a9a'], [0.8, '#e89a9a'], [1, '#f8c8a0']]) + lgrad('ice', [[0, '#8fb4e8'], [1, '#c8dcf8']]) + rgrad('moonglow', '#fff6e0', 0.4),
    `.g1{animation:g1 17s ease-in-out infinite alternate}
.g2{animation:g2 23s ease-in-out -9s infinite alternate}
.g3{animation:g1 27s ease-in-out -19s infinite alternate-reverse}
.g4{animation:g2 19s ease-in-out -3s infinite alternate-reverse}
.g5{animation:g1 21s ease-in-out -6s infinite alternate}
@keyframes g1{from{transform:translate(330px,0)}to{transform:translate(1180px,12px)}}
@keyframes g2{from{transform:translate(1240px,0)}to{transform:translate(420px,-10px)}}`,
    ['g1', 'g2', 'g3', 'g4', 'g5'],
    body,
  )
}
