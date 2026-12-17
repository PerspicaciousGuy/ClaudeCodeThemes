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

// The house: walls, snowy roof, door with a wreath, lit windows and a chimney.
function house(x, base) {
  const win = (wx, wy) => `<rect x="${wx}" y="${wy}" width="66" height="62" rx="4" fill="#ffdf8a" stroke="#fff" stroke-width="7"/><path d="M${wx + 33} ${wy}v62M${wx} ${wy + 31}h66" stroke="#fff" stroke-width="4"/>`

  return (
    `<rect x="${x + 280}" y="${base - 360}" width="46" height="110" fill="#9a4a3a"/><rect x="${x + 274}" y="${base - 372}" width="58" height="18" rx="8" fill="#fff"/>` +
    smoke(x + 303, base - 385, '#c9d4e4') +
    `<rect x="${x}" y="${base - 230}" width="380" height="230" fill="#c4574a"/>` +
    `<path d="M${x - 34} ${base - 222}L${x + 190} ${base - 380}L${x + 414} ${base - 222}Z" fill="#7a3a34"/>` +
    `<path d="M${x - 40} ${base - 226}L${x + 190} ${base - 390}L${x + 420} ${base - 226}L${x + 392} ${base - 224}Q${x + 360} ${base - 252} ${x + 330} ${base - 262}L${x + 190} ${base - 362}L${x + 50} ${base - 262}Q${x + 20} ${base - 250} ${x - 12} ${base - 224}Z" fill="#fff"/>` +
    `<rect x="${x + 155}" y="${base - 130}" width="72" height="130" rx="34" fill="#2f6a4a"/><circle cx="${x + 212}" cy="${base - 62}" r="5" fill="#ffd257"/>` +
    `<circle cx="${x + 191}" cy="${base - 92}" r="21" fill="none" stroke="#1f5a34" stroke-width="12"/><path d="M${x + 191} ${base - 72}l-16 18M${x + 191} ${base - 72}l16 18" stroke="#d93a3a" stroke-width="7"/>` +
    win(x + 42, base - 180) + win(x + 272, base - 180) + win(x + 157, base - 290) +
    lights(x - 30, base - 220, x + 190, base - 226, 14, 9) + lights(x + 190, base - 226, x + 410, base - 220, 14, 9)
  )
}

function snowman(x, base) {
  return (
    `<ellipse cx="${x}" cy="${base}" rx="96" ry="14" fill="#b8cbe4"/>` +
    `<circle cx="${x}" cy="${base - 56}" r="66" fill="#fff" stroke="#c4d6ee" stroke-width="3"/><circle cx="${x}" cy="${base - 148}" r="46" fill="#fff" stroke="#c4d6ee" stroke-width="3"/>` +
    `<path d="M${x - 50} ${base - 80}L${x - 128} ${base - 140}M${x - 104} ${base - 122}l-4 -28" stroke="#6a4630" stroke-width="7" stroke-linecap="round"/>` +
    `<g class="wave"><path d="M${x + 50} ${base - 80}L${x + 122} ${base - 150}M${x + 100} ${base - 130}l26 -2" stroke="#6a4630" stroke-width="7" stroke-linecap="round"/></g>` +
    `<circle cx="${x}" cy="${base - 215}" r="34" fill="#fff" stroke="#c4d6ee" stroke-width="3"/><rect x="${x - 34}" y="${base - 248}" width="68" height="9" fill="#2a3040"/><rect x="${x - 22}" y="${base - 292}" width="44" height="46" fill="#2a3040"/><rect x="${x - 22}" y="${base - 258}" width="44" height="10" fill="#d93a3a"/>` +
    `<circle cx="${x - 12}" cy="${base - 222}" r="4.5" fill="#222"/><circle cx="${x + 12}" cy="${base - 222}" r="4.5" fill="#222"/><path d="M${x} ${base - 213}l34 8l-34 6z" fill="#f08a2c"/>` +
    `<path d="M${x - 36} ${base - 184}q36 16 72 0v16q-36 16 -72 0z" fill="#d93a3a"/><path d="M${x + 16} ${base - 170}l10 58l20 -4l-10 -58z" fill="#d93a3a"/>` +
    [150, 120, 90].map(dy => `<circle cx="${x}" cy="${base - dy}" r="5" fill="#2a3040"/>`).join('')
  )
}

// A child in a bobble hat.
function child(x, base, coat) {
  return `<path d="M${x - 8} ${base}v-22M${x + 8} ${base}v-22" stroke="#3a4560" stroke-width="9" stroke-linecap="round"/><path d="M${x - 18} ${base - 18}q2 -46 18 -46q16 0 18 46z" fill="${coat}"/><circle cx="${x}" cy="${base - 72}" r="14" fill="#f2c4a0"/><path d="M${x - 15} ${base - 76}q15 -26 30 0z" fill="${coat}"/><circle cx="${x}" cy="${base - 92}" r="6" fill="#fff"/>`
}

export function buildScene() {
  const r = rng(1225)
  let pines = ''

  for (let i = 0; i < 46; i++) {
    const x = r1(i * 36 + r() * 24)
    const y = r1(556 + Math.sin(i * 0.5) * 16)
    const h = r1(34 + r() * 46)

    pines += `<path d="M${x} ${r1(y - h)}l${r1(h * 0.3)} ${h}h${r1(-h * 0.6)}z" fill="${i % 3 ? '#8fb4bc' : '#7aa3ae'}"/>`
  }

  const cloud = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="drift"><ellipse rx="90" ry="26" fill="#fff"/><circle cx="-24" cy="-16" r="30" fill="#fff"/><circle cx="24" cy="-20" r="38" fill="#fff"/></g></g>`
  let fence = ''

  for (let x = 20; x < 420; x += 40) fence += `<path d="M${x} 806v-62l12 -14l12 14v62z" fill="#a9785a"/><path d="M${x} 744l12 -14l12 14z" fill="#fff"/>`

  const body =
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>` +
    `<circle cx="1370" cy="150" r="190" fill="url(#glow)"/><circle cx="1370" cy="150" r="56" fill="#fff4c8"/>` +
    cloud(260, 130, 1) + cloud(780, 90, 0.7) + cloud(1090, 220, 0.85) +
    `<path d="M0 520L180 360L330 500L520 320L760 520L960 370L1150 500L1360 340L1600 510V640H0Z" fill="#b6cde8"/>` +
    `<path d="M520 320L462 376L512 364L540 386L586 372ZM1360 340L1304 388L1352 378L1380 398L1426 392ZM180 360L134 404L178 394L204 412L238 414Z" fill="#fff"/>` +
    pines +
    `<path d="M0 560Q400 520 800 570T1600 548V900H0Z" fill="#e6eefa"/>` +
    house(110, 690) +
    `<path d="M0 690Q380 660 760 712T1600 690V900H0Z" fill="#f4f8ff"/>` +
    `<path d="M300 700Q420 760 560 790T720 900H860Q760 800 620 760T372 700Z" fill="#d4e0f2"/>` +
    xmasTree(r, 1270, 760, 440, '#2f6e4c', '#fff') +
    gift(1130, 776, 74, 56, '#d93a3a', '#ffd257') + gift(1350, 778, 90, 70, '#3a7ad0', '#fff') + gift(1262, 796, 62, 44, '#3f9a5a', '#ff8ad0') +
    snowman(830, 790) +
    fence +
    child(560, 830, '#d93a3a') + child(1020, 848, '#3a7ad0') +
    `<path d="M580 800Q610 790 634 822" fill="none" stroke="#6a4630" stroke-width="2.5"/><path d="M628 834h78q22 0 18 -24M636 834v-14M694 834v-14M632 820h72" fill="none" stroke="#8a5a34" stroke-width="6" stroke-linecap="round"/>` + gift(646, 818, 38, 30, '#3f9a5a', '#ffd257') +
    `<g class="hop"><g transform="translate(470 866)"><ellipse rx="16" ry="12" fill="#c8552e"/><circle cx="12" cy="-10" r="9" fill="#c8552e"/><circle cx="6" cy="2" r="8" fill="#f08a2c"/><circle cx="15" cy="-12" r="2" fill="#222"/><path d="M20 -10l8 3l-8 3z" fill="#444"/></g></g>` +
    snow(r, 110, '#fff')

  return svg(
    lgrad('sky', [[0, '#8fc4f2'], [0.6, '#d6eafc'], [1, '#fdf0e4']]),
    `.drift{animation:drift 60s ease-in-out infinite alternate}
.wave{animation:wave 2.6s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:0 100%}
.hop{animation:hop 1.2s ease-in-out infinite alternate}
@keyframes drift{from{transform:translateX(-50px)}to{transform:translateX(60px)}}
@keyframes wave{from{transform:rotate(-8deg)}to{transform:rotate(14deg)}}
@keyframes hop{from{transform:translateY(0)}to{transform:translateY(-9px)}}`,
    ['drift', 'wave', 'hop'],
    body,
  )
}
