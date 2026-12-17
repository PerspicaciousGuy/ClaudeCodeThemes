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

export function buildScene() {
  const r = rng(77)
  const cx = 640
  const cy = 420
  const rad = 300
  let bokeh = ''
  let flakes = ''

  for (let i = 0; i < 60; i++) bokeh += `<circle class="tw" style="--d:${r1(3 + r() * 5)}s;--l:${r1(-r() * 6)}s" cx="${r1(r() * W)}" cy="${r1(r() * 560)}" r="${r1(8 + r() * 30)}" fill="url(#${['b1', 'b2', 'b3'][i % 3]})"/>`

  // Flakes swirl inside the glass; the clip keeps them there.
  for (let i = 0; i < 90; i++) flakes += `<g class="swirl" style="--d:${r1(5 + r() * 8)}s;--l:${r1(-r() * 12)}s;--x:${r1((r() - 0.5) * 120)}px"><circle cx="${r1(cx - rad + r() * rad * 2)}" cy="${cy - rad}" r="${r1(1.5 + r() * 3)}" fill="#fff"/></g>`

  const house = (x, base, k, wall) => `<g transform="translate(${x} ${base}) scale(${k})"><rect x="-55" y="-80" width="110" height="80" fill="${wall}"/><path d="M-70 -76L0 -138L70 -76Z" fill="#fff"/><rect x="24" y="-130" width="18" height="34" fill="#7a3a34"/><rect x="-38" y="-60" width="28" height="28" fill="#ffd978"/><rect x="12" y="-60" width="28" height="60" rx="12" fill="#3a2016"/></g>`

  const body =
    `<rect width="${W}" height="${H}" fill="url(#room)"/>` + bokeh +
    lights(0, 30, 540, 30, 70, 22) + lights(540, 30, 1080, 30, 70, 22) + lights(1080, 30, 1600, 30, 70, 22) +
    // table
    `<rect y="720" width="${W}" height="180" fill="#4a2c1c"/><rect y="720" width="${W}" height="14" fill="#7a4e30"/>` +
    `<ellipse cx="${cx}" cy="780" rx="330" ry="34" fill="#000" opacity=".35"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${rad + 130}" fill="url(#halo)"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="url(#inside)"/>` +
    `<g clip-path="url(#globe)">` +
    `<circle cx="${cx + 150}" cy="${cy - 160}" r="34" fill="#f4f1de"/>` +
    `<path d="M340 560L480 380L600 520L720 360L940 560V740H340Z" fill="#4a6aa8"/><path d="M480 380L446 424L478 416L500 436L524 432ZM720 360L680 408L716 398L740 420L776 414Z" fill="#eaf2ff"/>` +
    `<path d="M320 600Q470 530 640 590T960 580V740H320Z" fill="#dce8fb"/>` +
    xmasTree(r, 450, 620, 190, '#1f5a44', '#fff') + xmasTree(r, 860, 626, 150, '#2a6a50', '#ffd98a') +
    house(560, 632, 1.15, '#c4574a') + house(752, 620, 0.9, '#3a62b0') + smoke(603, 470, '#cdd8f0') +
    `<path d="M320 650Q480 610 640 648T960 636V740H320Z" fill="#f4f8ff"/>` +
    xmasTree(r, 665, 668, 110, '#2f7a54', '#fff') +
    `<g transform="translate(520 676)"><circle cy="-18" r="26" fill="#fff"/><circle cy="-56" r="18" fill="#fff"/><circle cx="-6" cy="-60" r="3" fill="#222"/><circle cx="7" cy="-60" r="3" fill="#222"/><path d="M0 -54l18 4l-18 4z" fill="#f08a2c"/><path d="M-18 -40q18 8 36 0" fill="none" stroke="#d93a3a" stroke-width="8"/><rect x="-14" y="-92" width="28" height="22" fill="#2a3040"/></g>` +
    flakes + `</g>` +
    // glass shine and rim
    `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="url(#glass)" stroke="#dcefff" stroke-width="6" stroke-opacity=".8"/>` +
    `<path d="M${cx - 250} ${cy - 60}Q${cx - 220} ${cy - 230} ${cx - 60} ${cy - 268}" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round" opacity=".4"/><circle cx="${cx - 246}" cy="${cy - 10}" r="9" fill="#fff" opacity=".4"/>` +
    // base
    `<path d="M430 660H850L900 776Q640 806 380 776Z" fill="#8a3a2e"/><path d="M418 686Q640 712 862 686M396 746Q640 776 884 746" fill="none" stroke="#e0b060" stroke-width="9"/><rect x="560" y="712" width="160" height="34" rx="8" fill="#e8c878"/><path d="M584 729h112" stroke="#7a4a28" stroke-width="5" stroke-dasharray="14 7"/>` +
    // presents, candle and cocoa on the table
    gift(1060, 790, 150, 120, '#2f7a54', '#ffd257') + gift(1230, 816, 110, 90, '#3a62b0', '#fff') + gift(980, 830, 80, 62, '#d93a4a', '#fff4dc') +
    `<rect x="170" y="660" width="54" height="130" rx="8" fill="#f4ead8"/><circle cx="197" cy="636" r="70" fill="url(#glow)"/><g class="flame"><path d="M197 658q-18 -14 0 -46q18 32 0 46z" fill="#ffb03a"/></g>` +
    `<rect x="1400" y="726" width="86" height="80" rx="14" fill="#c83a3a"/><path d="M1486 744a22 22 0 0 1 0 44" fill="none" stroke="#c83a3a" stroke-width="12"/>` + smoke(1442, 712, '#e8dcd0')

  return svg(
    lgrad('room', [[0, '#140f28'], [1, '#3a2038']]) + lgrad('inside', [[0, '#14265a'], [1, '#5a7ab8']]) + rgrad('b1', '#ffb347', 0.45) + rgrad('b2', '#ff6a7a', 0.35) + rgrad('b3', '#6ad0a0', 0.3) + rgrad('halo', '#8fc8ff', 0.22) +
      `<radialGradient id="glass" cx=".4" cy=".35" r=".65"><stop offset=".6" stop-color="#cfe8ff" stop-opacity="0"/><stop offset="1" stop-color="#cfe8ff" stop-opacity=".22"/></radialGradient><clipPath id="globe"><circle cx="${cx}" cy="${cy}" r="${rad - 3}"/></clipPath>`,
    `.swirl{animation:swirl var(--d,8s) linear infinite;animation-delay:var(--l,0s)}
.flame{animation:flame .8s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 100%}
@keyframes swirl{0%{transform:translate(0,0);opacity:0}8%,90%{opacity:.9}50%{transform:translate(var(--x),300px)}100%{transform:translate(0,600px);opacity:0}}
@keyframes flame{from{transform:scale(1,.9) skewX(-5deg)}to{transform:scale(.92,1.1) skewX(5deg)}}`,
    ['swirl', 'flame'],
    body,
  )
}
