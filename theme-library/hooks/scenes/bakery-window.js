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

// A round country loaf with scored crust.
function boule(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="2" rx="48" ry="6" fill="#3a1e08" opacity=".25"/><path d="M-46 0 C-50 -34 -24 -50 0 -50 C26 -50 50 -32 46 0Z" fill="url(#crust)"/><path d="M-26 -34Q-8 -22 -2 -42M-4 -26Q16 -16 22 -38M18 -18Q32 -14 36 -28" stroke="#f6d59a" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="-20" cy="-34" rx="12" ry="5" fill="#fff" opacity=".22"/></g>`
}

// A long baguette, leaning.
function baguette(x, y, a, s = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><rect x="-13" y="-128" width="26" height="130" rx="13" fill="url(#crust)"/><path d="M-8 -108l16 -12M-8 -82l16 -12M-8 -56l16 -12M-8 -30l16 -12" stroke="#f6d59a" stroke-width="5" stroke-linecap="round"/></g>`
}

function croissant(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-44 0C-46 -20 -28 -30 -18 -26C-12 -40 14 -40 20 -26C32 -30 48 -18 44 0C34 -8 26 -8 18 -4C6 -10 -8 -10 -18 -4C-28 -8 -36 -6 -44 0Z" fill="url(#crust)"/><path d="M-18 -26Q-24 -14 -18 -4M20 -26Q24 -14 18 -4M0 -35V-8" stroke="#f3cc88" stroke-width="3" fill="none" stroke-linecap="round"/></g>`
}

// A tin loaf with a domed top.
function tin(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-38 0V-30C-48 -52 -16 -58 -8 -46C0 -60 28 -58 28 -44C46 -52 48 -28 38 -28V0Z" fill="url(#crust)"/><path d="M-30 -42Q0 -54 30 -40" stroke="#f6d59a" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/></g>`
}

function steam(x, y, delay) {
  let g = ''

  for (let i = 0; i < 3; i++) {
    g += `<g class="steam" style="--l:${r1(delay - i * 1.7)}s"><path d="M${x + i * 16 - 16} ${y}c-14 -18 14 -30 0 -50s12 -30 2 -46" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></g>`
  }

  return g
}

// A striped awning with a scalloped hem, from x0 to x1 hanging below y.
function awning(x0, x1, y, color) {
  const n = Math.round((x1 - x0) / 62)
  const w = (x1 - x0) / n
  let stripes = ''
  let hem = ''

  for (let i = 0; i < n; i++) {
    const a = x0 + w * i
    const top = x0 + 26 + ((x1 - x0 - 52) / n) * i
    const c = i % 2 === 0 ? color : '#fff6e4'

    stripes += `<path d="M${r1(top)} ${y}H${r1(top + (x1 - x0 - 52) / n + 0.6)}L${r1(a + w + 0.6)} ${y + 74}H${r1(a)}Z" fill="${c}"/>`
    hem += `<path d="M${r1(a)} ${y + 73}h${r1(w + 0.6)}v8a${r1(w / 2)} ${r1(w / 2.2)} 0 0 1 ${r1(-w - 0.6)} 0Z" fill="${c}"/>`
  }

  return `<path d="M${x0} ${y + 100}H${x1}V${y + 132}H${x0}Z" fill="#4a2a14" opacity=".14"/><rect x="${x0 + 18}" y="${y - 12}" width="${x1 - x0 - 36}" height="14" rx="7" fill="#5a3a24"/>${stripes}<g class="hem" style="transform-origin:0 ${y + 73}px">${hem}</g><path d="M${x0 + 26} ${y}H${x1 - 26}L${x1} ${y + 74}H${x0}Z" fill="url(#shade)"/>`
}

function pot(r, x, y, s, flower) {
  let leaves = ''
  let buds = ''

  for (let i = 0; i < 14; i++) {
    const lx = r1((r() - 0.5) * 74)
    const ly = r1(-52 - r() * 46)

    leaves += `<ellipse cx="${lx}" cy="${ly}" rx="${r1(12 + r() * 10)}" ry="${r1(7 + r() * 5)}" transform="rotate(${Math.round(r() * 180)} ${lx} ${ly})" fill="${['#5c8a4a', '#76a35a', '#47743c'][i % 3]}"/>`
  }
  for (let i = 0; i < 7; i++) {
    buds += `<circle cx="${r1((r() - 0.5) * 76)}" cy="${r1(-58 - r() * 46)}" r="${r1(5 + r() * 4)}" fill="${flower}"/>`
  }

  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="2" rx="40" ry="7" fill="#3a2408" opacity=".2"/><g class="leafsway">${leaves}${buds}</g><path d="M-34 -46H34L24 0H-24Z" fill="#c8704a"/><rect x="-39" y="-54" width="78" height="13" rx="4" fill="#dc8a5e"/></g>`
}

// A cat curled asleep, about 190 wide, resting on y = 0.
function cat() {
  return `<ellipse cy="3" rx="102" ry="9" fill="#3a2408" opacity=".22"/>
<g class="breath">
<path d="M-82 0C-100 -46 -52 -82 6 -76C66 -72 96 -38 86 0Z" fill="#e2924a"/>
<path d="M-18 -75q10 22 4 40M14 -76q12 22 8 40M44 -66q10 18 8 34" stroke="#b86a2a" stroke-width="9" fill="none" stroke-linecap="round"/>
</g>
<g class="head">
<path d="M-96 -48L-92 -84L-68 -64ZM-48 -68L-26 -86L-22 -48Z" fill="#e2924a"/>
<path d="M-90 -56L-89 -73L-77 -63ZM-44 -66L-31 -76L-29 -57Z" fill="#f2b4a0"/>
<ellipse cx="-58" cy="-34" rx="44" ry="36" fill="#eaa05a"/>
<ellipse cx="-58" cy="-20" rx="26" ry="18" fill="#fbf0e0"/>
<path d="M-82 -38q9 8 18 0M-52 -38q9 8 18 0" stroke="#5a3014" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M-63 -27h10l-5 6Z" fill="#c8606a"/>
<path d="M-58 -21q-5 8 -11 4M-58 -21q5 8 11 4M-86 -24l-24 -4M-86 -18l-22 6M-30 -24l24 -4M-30 -18l22 6" stroke="#8a5a34" stroke-width="1.6" fill="none" stroke-linecap="round"/>
</g>
<g class="tail"><path d="M74 -8C112 -2 108 22 62 14C30 8 6 4 -18 10" stroke="#d6823c" stroke-width="19" fill="none" stroke-linecap="round"/><path d="M-18 10C-6 7 4 6 14 7" stroke="#fbf0e0" stroke-width="18" fill="none" stroke-linecap="round"/></g>`
}

function sparrow(x, y, s, d, flip) {
  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><ellipse cy="2" rx="20" ry="4" fill="#3a2408" opacity=".2"/><path d="M-4 -4v6M6 -4v6" stroke="#7a5230" stroke-width="2"/><g class="peck" style="--l:${d}s"><path d="M-30 -22L-12 -16L-14 -6Z" fill="#6a4426"/><ellipse cy="-14" rx="18" ry="12" fill="#a8764a"/><ellipse cx="4" cy="-10" rx="11" ry="8" fill="#e8d4b4"/><path d="M-12 -18Q-2 -24 8 -15Q-4 -8 -12 -18Z" fill="#7a5030"/><circle cx="15" cy="-24" r="9" fill="#8a5c36"/><circle cx="18" cy="-26" r="1.8" fill="#1a0e06"/><path d="M23 -25l8 3l-8 3Z" fill="#d89a30"/></g></g>`
}

export function buildScene() {
  const r = rng(53)

  const defs =
    vgrad('wall', [[0, '#f6e6cc'], [1, '#efd9ba']]) +
    vgrad('crust', [[0, '#e8a654'], [1, '#a8601e']]) +
    vgrad('inside', [[0, '#6a3c1e'], [1, '#a2663a']]) +
    vgrad('shade', [[0, '#fff', 0.18], [1, '#4a2208', 0.16]]) +
    vgrad('walk', [[0, '#cdb594'], [1, '#a98f70']]) +
    vgrad('doorGlass', [[0, '#cfe6e4'], [1, '#f2e2c0']]) +
    rgrad('glow', '#ffd58a', 0.75) + rgrad('sunlight', '#fff6d8', 0.85)

  const css = `
.steam{animation:steam 5s ease-in-out infinite;animation-delay:var(--l,0s)}
.hem{animation:hem 4s ease-in-out infinite alternate}
.swing{animation:swing 4.6s ease-in-out infinite alternate;transform-origin:604px 236px}
.leafsway{animation:leafsway 5s ease-in-out infinite alternate;transform-origin:0 -50px}
.breath{animation:breath 3.8s ease-in-out infinite alternate;transform-origin:0 0}
.head{animation:head 3.8s ease-in-out infinite alternate}
.tail{animation:tail 6s ease-in-out infinite;transform-origin:74px -8px}
.peck{animation:peck 3.6s ease-in-out infinite;animation-delay:var(--l,0s);transform-origin:0 -8px}
.lamp{animation:lamp 4s ease-in-out infinite alternate}
.shaft{animation:shaft 12s ease-in-out infinite alternate}
.mote{animation:mote var(--d,14s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.petal{animation:petal var(--d,18s) linear infinite;animation-delay:var(--l,0s);transform-box:fill-box;transform-origin:center}
@keyframes steam{0%{transform:translateY(14px);opacity:0}30%{opacity:.75}100%{transform:translateY(-46px);opacity:0}}
@keyframes hem{from{transform:scaleY(.88)}to{transform:scaleY(1.14)}}
@keyframes swing{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
@keyframes leafsway{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}
@keyframes breath{from{transform:scaleY(.96)}to{transform:scaleY(1.05)}}
@keyframes head{from{transform:translateY(0)}to{transform:translateY(-2px)}}
@keyframes tail{0%,70%,100%{transform:rotate(0)}80%{transform:rotate(-7deg)}90%{transform:rotate(3deg)}}
@keyframes peck{0%,55%,100%{transform:rotate(0)}62%,70%{transform:rotate(34deg)}66%{transform:rotate(14deg)}}
@keyframes lamp{from{opacity:.7}to{opacity:1}}
@keyframes shaft{from{opacity:.5}to{opacity:1}}
@keyframes mote{from{transform:translate(0,0)}to{transform:translate(46px,-58px)}}
@keyframes petal{0%{transform:translate(0,0) rotate(0);opacity:1}78%{opacity:1}100%{transform:translate(-340px,720px) rotate(560deg);opacity:0}}
@media (prefers-reduced-motion:reduce){.steam,.hem,.swing,.leafsway,.breath,.head,.tail,.peck,.lamp,.shaft,.mote,.petal{animation:none}}
`

  // Plaster, with a few bricks showing through at the edges and over the middle.
  let bricks = ''

  for (const [x, y, n] of [[0, 40, 3], [1440, 90, 3], [690, 150, 2], [900, 560, 3], [700, 640, 2], [1500, 760, 1], [20, 740, 2], [880, 60, 2]]) {
    for (let i = 0; i < n; i++) {
      bricks += `<rect x="${x + (i % 2) * 28}" y="${y + i * 24}" width="66" height="19" rx="3" fill="#d89a72" opacity=".38"/><rect x="${x + (i % 2) * 28 + 72}" y="${y + i * 24}" width="52" height="19" rx="3" fill="#c88660" opacity=".3"/>`
    }
  }

  const beam = `<rect y="0" width="${W}" height="30" fill="#9a6a44"/><rect y="30" width="${W}" height="9" fill="#6a4428"/>`
  const shaft = `<g class="shaft"><path d="M690 40L900 40L720 760L520 760ZM960 40L1030 40L870 760L810 760Z" fill="#fff8e0" opacity=".28"/></g>`

  // The shop window on the left, full of bread.
  let shelves = ''

  for (const y of [420, 530, 646]) {
    shelves += `<rect x="86" y="${y}" width="472" height="14" rx="3" fill="#caa06a"/><rect x="86" y="${y + 14}" width="472" height="7" fill="#3a200e" opacity=".35"/>`
  }

  const goods =
    boule(150, 420, 1.05) + tin(262, 420, 1) + boule(372, 420, 0.85) + tin(478, 420, 0.92) +
    croissant(142, 530, 1) + croissant(232, 530, 0.9) + croissant(190, 508, 0.85) + boule(336, 530, 1.1) + croissant(450, 530, 1.05) + croissant(520, 530, 0.7) +
    `<path d="M104 590H236L222 646H118Z" fill="#b98a4e"/><path d="M110 604H230M114 618H226M118 632H222" stroke="#8a5e2c" stroke-width="3"/>` +
    baguette(134, 600, -18) + baguette(166, 596, -4) + baguette(196, 600, 12) + baguette(214, 606, 24, 0.9) +
    tin(320, 646, 1.1) + boule(430, 646, 1.15) + croissant(520, 646, 0.8)

  let lamps = ''

  for (const x of [200, 440]) {
    lamps += `<path d="M${x} 262V300" stroke="#2c1a0c" stroke-width="3"/><g class="lamp"><circle cx="${x}" cy="318" r="62" fill="url(#glow)"/></g><path d="M${x - 24} 316Q${x} 280 ${x + 24} 316Z" fill="#4a6a5c"/><circle cx="${x}" cy="318" r="7" fill="#fff2c0"/>`
  }

  const shop =
    `<rect x="58" y="246" width="528" height="480" rx="8" fill="#4f7a68"/>` +
    `<rect x="80" y="268" width="484" height="436" fill="url(#inside)"/>` +
    lamps +
    shelves +
    goods +
    steam(150, 358, 0) + steam(336, 458, -2.1) + steam(430, 576, -3.6) +
    `<path d="M92 268L190 268L92 470ZM232 268L268 268L92 640L92 590Z" fill="#fff" opacity=".13"/>` +
    `<path d="M322 268V704" stroke="#4f7a68" stroke-width="10"/><rect x="80" y="268" width="484" height="436" fill="none" stroke="#3a5c4e" stroke-width="5"/>` +
    `<rect x="38" y="722" width="568" height="24" rx="6" fill="#e8d2ac"/><rect x="58" y="746" width="528" height="62" fill="#44695a"/><path d="M82 758H300V796H82ZM344 758H562V796H344Z" fill="none" stroke="#6a9884" stroke-width="3"/>` +
    awning(30, 616, 172, '#c8503e')

  const sign = `<path d="M586 232H650" stroke="#3a2616" stroke-width="6" stroke-linecap="round"/><g class="swing"><path d="M604 236L590 292M604 236L634 292" stroke="#3a2616" stroke-width="2.4"/><circle cx="612" cy="334" r="50" fill="#fff2d8" stroke="#8a5a30" stroke-width="7"/><path d="M590 354C566 330 586 304 608 320C618 328 624 342 634 354M634 354C658 330 638 304 616 320C606 328 600 342 590 354" stroke="#b8742c" stroke-width="10" fill="none" stroke-linecap="round"/></g>`

  // The door on the right, with a wide sill beside it for the cat.
  const door =
    `<rect x="1352" y="290" width="206" height="520" rx="10" fill="#44695a"/><path d="M1374 430C1374 290 1536 290 1536 430V560H1374Z" fill="url(#doorGlass)"/><path d="M1455 328V560M1374 452H1536" stroke="#44695a" stroke-width="9"/><path d="M1386 540L1440 360H1462L1400 556Z" fill="#fff" opacity=".3"/><path d="M1376 592H1534V780H1376Z" fill="none" stroke="#6a9884" stroke-width="4"/><circle cx="1384" cy="576" r="9" fill="#e8b84a"/>` +
    `<rect x="1352" y="808" width="206" height="14" fill="#b89a78"/>`

  const sill =
    `<rect x="1052" y="392" width="268" height="282" rx="8" fill="#4f7a68"/><rect x="1070" y="410" width="232" height="246" fill="url(#doorGlass)"/><path d="M1186 410V656M1070 500H1302" stroke="#4f7a68" stroke-width="8"/>` +
    `<path d="M1070 410q40 40 22 130q-6 40 -22 52ZM1302 410q-40 40 -22 130q6 40 22 52Z" fill="#e8a0a0" opacity=".9"/>` +
    `<rect x="1030" y="664" width="312" height="28" rx="7" fill="#e8d2ac"/><path d="M1062 692v30l30 -30ZM1310 692v30l-30 -30Z" fill="#a8845c"/>` +
    `<g transform="translate(1180 662) scale(1.1)">${cat()}</g>`

  let cobbles = ''

  for (let row = 0; row < 4; row++) {
    const y = 826 + row * 24

    for (let x = -30 + (row % 2) * 34; x < W; x += 68) {
      cobbles += `<rect x="${r1(x + r() * 6)}" y="${y}" width="${r1(54 + r() * 8)}" height="18" rx="9" fill="${r() > 0.5 ? '#c2a886' : '#b49a7a'}"/>`
    }
  }

  const walk = `<rect y="808" width="${W}" height="${H - 808}" fill="url(#walk)"/><rect y="808" width="${W}" height="10" fill="#8a7054" opacity=".45"/>${cobbles}`

  // A crate of loaves on the pavement.
  const crate = `<g transform="translate(962 824)"><ellipse cy="3" rx="76" ry="8" fill="#3a2408" opacity=".2"/>${baguette(-26, -40, -22, 0.85)}${baguette(0, -42, -6, 0.9)}${baguette(24, -40, 14, 0.82)}<path d="M-62 -56H62V0H-62Z" fill="#b98a4e"/><path d="M-62 -38H62M-62 -19H62M-44 -56V0M44 -56V0" stroke="#7a5026" stroke-width="5"/></g>`

  let motes = ''

  for (let i = 0; i < 26; i++) {
    motes += `<g class="mote" style="--d:${r1(10 + r() * 12)}s;--l:${r1(-r() * 20)}s"><circle cx="${r1(560 + r() * 440)}" cy="${r1(140 + r() * 560)}" r="${r1(1.4 + r() * 2.2)}" fill="#fff4cc" opacity=".8"/></g>`
  }

  let petals = ''

  for (let i = 0; i < 10; i++) {
    petals += `<g class="petal" style="--d:${r1(16 + r() * 16)}s;--l:${r1(-r() * 30)}s"><ellipse cx="${r1(1150 + r() * 520)}" cy="${r1(-30 - r() * 60)}" rx="8" ry="5" fill="#f2a6ae"/></g>`
  }

  const body =
    `<rect width="${W}" height="${H}" fill="url(#wall)"/>` +
    bricks +
    `<circle cx="820" cy="300" r="420" fill="url(#sunlight)" opacity=".7"/>` +
    shaft +
    beam +
    walk +
    shop +
    sign +
    sill +
    door +
    awning(1018, 1586, 196, '#4f8a9a') +
    pot(r, 650, 824, 1, '#e86a6a') + pot(r, 718, 836, 0.72, '#f2c14e') +
    pot(r, 1322, 832, 1.05, '#9a72c0') + pot(r, 28, 856, 1.15, '#f2a6ae') +
    crate +
    sparrow(790, 866, 1.1, 0, false) + sparrow(858, 880, 0.9, -1.4, true) + sparrow(560, 872, 1, -2.5, false) +
    motes +
    petals

  return svg(defs, css, body)
}
