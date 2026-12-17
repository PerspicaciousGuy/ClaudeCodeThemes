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

function stocking(x, y, color) {
  return `<g transform="translate(${x} ${y})"><g class="swing"><path d="M0 0h40v58q0 30 -30 30h-20q-18 -4 -12 -22q6 -14 22 -8z" fill="${color}"/><rect x="-4" y="-4" width="48" height="18" rx="6" fill="#f4efe4"/><circle cx="20" cy="40" r="6" fill="#ffd257"/></g></g>`
}

function flame(x, base, w, h, color, delay) {
  return `<g class="flame" style="--l:${delay}s;--d:${r1(0.6 - delay * 0.6)}s"><path d="M${x - w} ${base}Q${x - w} ${r1(base - h * 0.45)} ${x} ${base - h}Q${r1(x + w * 0.3)} ${r1(base - h * 0.55)} ${r1(x + w * 0.6)} ${r1(base - h * 0.7)}Q${r1(x + w * 1.2)} ${r1(base - h * 0.3)} ${x + w} ${base}Z" fill="${color}"/></g>`
}

export function buildScene() {
  const r = rng(317)
  let wall = ''
  let planks = ''
  let bricks = ''
  let flakes = ''
  let embers = ''

  for (let x = 30; x < W; x += 90) wall += `<path d="M${x} 0V690" stroke="#4a2838" stroke-width="28" opacity=".4"/>`

  for (let i = 0; i < 9; i++) planks += `<path d="M800 690L${-600 + i * 350} 900" stroke="#2a170e" stroke-width="3"/>`

  for (let row = 0; row < 11; row++) {
    for (let x = 180 + (row % 2) * 34; x < 560; x += 68) bricks += `<rect x="${x}" y="${356 + row * 31}" width="62" height="25" rx="3" fill="${['#8a3e30', '#974838', '#7c362a'][Math.floor(r() * 3)]}"/>`
  }

  // Snow seen through the window.
  for (let i = 0; i < 46; i++) flakes += `<g class="drop" style="--d:${r1(7 + r() * 8)}s;--l:${r1(-r() * 15)}s"><circle cx="${r1(670 + r() * 300)}" cy="140" r="${r1(1.2 + r() * 2.2)}" fill="#fff"/></g>`

  for (let i = 0; i < 16; i++) embers += `<g class="ember" style="--l:${r1(-r() * 4)}s;--x:${r1((r() - 0.5) * 70)}px"><circle cx="${r1(340 + r() * 120)}" cy="${r1(640 - r() * 40)}" r="${r1(1.4 + r() * 2)}" fill="#ffc25a"/></g>`

  const sock = ['#c83a3a', '#2f7a4a', '#c83a3a', '#3a5ea8']

  const body =
    `<rect width="${W}" height="${H}" fill="url(#wall)"/>` + wall +
    // the window onto the winter night
    `<rect x="660" y="130" width="320" height="330" fill="url(#night)"/><circle cx="900" cy="200" r="30" fill="#f4f1de"/>` +
    `<path d="M660 420q80 -60 160 -20t160 -30v90h-320z" fill="#cdd8f4"/><path d="M710 410l24 -76l24 76zM760 416l18 -52l18 52zM912 396l22 -68l22 68z" fill="#1c3a44"/>` +
    `<svg x="660" y="130" width="320" height="330" viewBox="660 130 320 330">${flakes}</svg>` +
    `<rect x="660" y="130" width="320" height="330" fill="none" stroke="#c8a070" stroke-width="16"/><path d="M820 130v330M660 290h320" stroke="#c8a070" stroke-width="9"/><rect x="640" y="458" width="360" height="22" rx="6" fill="#c8a070"/>` +
    `<path d="M606 104h88q-10 200 -58 380h-30zM1034 104h-88q10 200 58 380h30z" fill="#7a2a38"/><rect x="590" y="92" width="460" height="16" rx="8" fill="#b08850"/>` +
    // fireplace
    `<rect x="168" y="340" width="464" height="360" fill="#5a281e"/>` + bricks +
    `<rect x="140" y="318" width="520" height="40" rx="8" fill="#6a4026"/>` +
    `<path d="M280 700V560q120 -100 240 0v140z" fill="#140a08"/>` +
    `<circle class="glowpulse" cx="400" cy="640" r="360" fill="url(#fire)"/>` +
    flame(360, 676, 40, 110, '#e8541e', -0.1) + flame(430, 676, 44, 130, '#e8541e', -0.35) + flame(396, 676, 40, 96, '#ff9a2c', -0.5) + flame(352, 676, 22, 62, '#ffd257', -0.22) + flame(430, 676, 24, 72, '#ffd257', -0.44) +
    `<rect x="320" y="666" width="160" height="20" rx="10" fill="#3a2016" transform="rotate(5 400 676)"/><rect x="326" y="668" width="150" height="20" rx="10" fill="#4a2a1a" transform="rotate(-7 400 678)"/>` +
    embers +
    lights(146, 356, 400, 356, 16, 10) + lights(400, 356, 654, 356, 16, 10) +
    [190, 244, 530, 584].map((x, i) => stocking(x, 362, sock[i])).join('') +
    // mantel: a clock and two candles
    `<circle cx="400" cy="270" r="44" fill="#f4ead8" stroke="#8a5a34" stroke-width="10"/><path d="M400 270v-28M400 270h18" stroke="#3a2416" stroke-width="5"/>` +
    `<rect x="210" y="270" width="16" height="48" fill="#f4ead8"/><rect x="576" y="260" width="16" height="58" fill="#f4ead8"/>` +
    flame(218, 270, 8, 24, '#ffc25a', -0.3) + flame(584, 260, 8, 24, '#ffc25a', -0.15) +
    // floor, rug, tree and presents
    `<rect y="690" width="${W}" height="210" fill="#44281a"/>` + planks +
    `<rect x="156" y="690" width="488" height="30" rx="6" fill="#4a3a38"/>` +
    `<ellipse cx="760" cy="820" rx="440" ry="70" fill="#8a2e36"/><ellipse cx="760" cy="820" rx="370" ry="54" fill="none" stroke="#e0b868" stroke-width="7"/>` +
    `<circle cx="1280" cy="440" r="420" fill="url(#treeglow)"/>` +
    xmasTree(r, 1280, 790, 640, '#1e5236', '#e8c46a') +
    gift(1070, 800, 100, 78, '#c83a3a', '#ffd257') + gift(1186, 826, 74, 58, '#3a5ea8', '#f4efe4') + gift(1340, 818, 120, 92, '#2f7a4a', '#ff8a8a') + gift(1462, 796, 70, 56, '#8a4ab0', '#ffd257') +
    // a cat asleep on the rug
    `<g transform="translate(700 826)"><g class="breathe"><ellipse rx="78" ry="36" fill="#d08a48"/></g><circle cx="62" cy="-6" r="28" fill="#d8985a"/><path d="M44 -26l4 -24l18 16zM68 -32l18 -14l4 24z" fill="#d8985a"/><path d="M52 -6q6 5 12 0M72 -6q6 5 12 0" fill="none" stroke="#4a2a14" stroke-width="3"/><path d="M-70 8q-10 34 40 30t66 -6" fill="none" stroke="#c07a3a" stroke-width="16" stroke-linecap="round"/><path d="M-30 -30q10 14 6 26M0 -35q10 16 6 30" fill="none" stroke="#a8622c" stroke-width="7"/></g>` +
    // cocoa on a stool
    `<rect x="902" y="774" width="90" height="14" rx="6" fill="#7a5034"/><path d="M916 788l-8 52M978 788l8 52" stroke="#7a5034" stroke-width="10"/><rect x="930" y="742" width="36" height="32" rx="6" fill="#e8e0d0"/><path d="M966 750a10 10 0 0 1 0 18" fill="none" stroke="#e8e0d0" stroke-width="6"/>` +
    `<g transform="translate(948 736) scale(.5) translate(-948 -736)">${smoke(948, 736, '#e8dcd0')}</g>`

  return svg(
    lgrad('wall', [[0, '#1c1020'], [1, '#3e2230']]) + lgrad('night', [[0, '#0a1234'], [1, '#2c3a6e']]) + rgrad('fire', '#ff8a2a', 0.42) + rgrad('treeglow', '#ffc86a', 0.2),
    `.drop{animation:drop var(--d,10s) linear infinite;animation-delay:var(--l,0s)}
.ember{animation:ember 4s linear infinite;animation-delay:var(--l,0s)}
.flame{animation:flame var(--d,.7s) ease-in-out infinite alternate;animation-delay:var(--l,0s);transform-box:fill-box;transform-origin:50% 100%}
.glowpulse{animation:tw 2.4s ease-in-out infinite alternate}
.swing{animation:swing 6s ease-in-out infinite alternate}
.breathe{animation:breathe 3.4s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}
@keyframes drop{0%{transform:translate(0,-20px);opacity:0}10%,90%{opacity:.9}100%{transform:translate(20px,330px);opacity:0}}
@keyframes ember{0%{transform:translate(0,0);opacity:0}15%{opacity:1}100%{transform:translate(var(--x),-150px);opacity:0}}
@keyframes flame{from{transform:scale(1,.86) skewX(-4deg)}to{transform:scale(.92,1.14) skewX(5deg)}}
@keyframes swing{from{transform:rotate(-2deg)}to{transform:rotate(2deg)}}
@keyframes breathe{from{transform:scale(1,.96)}to{transform:scale(1.02,1.07)}}`,
    ['drop', 'ember', 'flame', 'glowpulse', 'swing', 'breathe'],
    body,
  )
}
