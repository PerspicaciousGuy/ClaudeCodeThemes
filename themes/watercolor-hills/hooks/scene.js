// Vector art on a 1600x900 canvas.
// Pure SVG + CSS animation: no script, nothing loaded. The watercolor look is built from
// layered see-through shapes with ragged edges, not filters.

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

// A wash of paint: strongest toward its rim, as pigment pools where water dries.
function bloom(id, color) {
  return `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity=".18"/><stop offset=".7" stop-color="${color}" stop-opacity=".34"/><stop offset=".93" stop-color="${color}" stop-opacity=".46"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`
}

const r1 = n => Math.round(n * 10) / 10

// A closed ragged blob around (cx, cy).
function blob(r, cx, cy, rx, ry, rough = 0.16, n = 18) {
  const pts = []

  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283
    const k = 1 - rough + r() * rough * 2

    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k])
  }

  const mid = (i, j) => [r1((pts[i][0] + pts[j][0]) / 2), r1((pts[i][1] + pts[j][1]) / 2)]
  let d = `M${mid(n - 1, 0).join(' ')}`

  for (let i = 0; i < n; i++) {
    d += ` Q${r1(pts[i][0])} ${r1(pts[i][1])} ${mid(i, (i + 1) % n).join(' ')}`
  }

  return `${d}Z`
}

const ridgeAt = (base, amp, wave, phase) => x => base + amp * Math.sin(x / wave + phase) + amp * 0.4 * Math.sin(x / (wave * 0.41) + phase * 1.7)

// One hill: a soft body, two ragged glazes slightly off from it, and a darker dried edge.
function hill(r, fn, id, edge) {
  const line = (dy, jitter) => {
    let d = `M-30 ${r1(fn(-30) + dy)}`

    for (let x = 0; x <= W + 30; x += 32) {
      d += ` L${x} ${r1(fn(x) + dy + (r() - 0.5) * jitter)}`
    }

    return d
  }
  const body = (dy, jitter) => `${line(dy, jitter)} L${W + 30} ${H + 20} L-30 ${H + 20}Z`

  return (
    `<path d="${body(0, 5)}" fill="url(#${id})"/>` +
    `<path d="${body(9, 13)}" fill="${edge}" opacity=".13"/>` +
    `<path d="${body(34, 24)}" fill="url(#${id})" opacity=".35"/>` +
    `<path d="${line(1, 4)}" fill="none" stroke="${edge}" stroke-width="2.4" opacity=".42"/>`
  )
}

// A tree as dabs of paint over a thin trunk.
function tree(r, x, y, s, colors) {
  let dabs = ''

  for (let i = 0; i < 5; i++) {
    dabs += `<path d="${blob(r, (r() - 0.5) * 38, -62 + (r() - 0.5) * 44, 20 + r() * 12, 18 + r() * 12, 0.22, 11)}" fill="${colors[i % colors.length]}" opacity="${r1(0.45 + r() * 0.2)}"/>`
  }

  return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(s)})"><path d="M0 4 Q-3 -22 1 -52 M0 -26 Q10 -34 16 -48 M-1 -36 Q-10 -44 -14 -54" stroke="#6b4f3a" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".8"/>${dabs}</g>`
}

// A hot-air balloon about 200 wide, hung at (0, 0) by the middle of its envelope.
function balloon(r) {
  const env = 'M0 -112 C66 -112 104 -66 104 -18 C104 36 46 76 24 100 L-24 100 C-46 76 -104 36 -104 -18 C-104 -66 -66 -112 0 -112Z'
  const gore = (w, color) => `<path d="M0 -112 C${w * 0.66} -112 ${w} -66 ${w} -18 C${w} 36 ${w * 0.45} 76 ${w * 0.23} 100 L${-w * 0.23} 100 C${-w * 0.45} 76 ${-w} 36 ${-w} -18 C${-w} -66 ${-w * 0.66} -112 0 -112Z" fill="${color}" opacity=".82"/>`

  return (
    `<path d="M-24 100L-17 142M24 100L17 142M-8 100L-6 142M8 100L6 142" stroke="#6b4f3a" stroke-width="2" opacity=".75"/>` +
    `<path d="${env}" fill="#fbf4e6"/>` +
    gore(104, '#e0705a') +
    gore(76, '#f2c46a') +
    gore(46, '#6fa8bf') +
    gore(17, '#fbf0da') +
    `<path d="${blob(r, -42, -44, 34, 46, 0.25, 12)}" fill="#fff" opacity=".28"/>` +
    `<path d="${blob(r, 58, 6, 30, 52, 0.25, 12)}" fill="#7a3a4a" opacity=".14"/>` +
    `<path d="${env}" fill="none" stroke="#9a5a48" stroke-width="2" opacity=".5"/>` +
    `<path d="M-20 142H20L15 170H-15Z" fill="#a8764a"/><path d="M-20 142H20" stroke="#6b4426" stroke-width="5" stroke-linecap="round"/><path d="M-9 146L-7 166M3 146L3 166M13 146L10 166" stroke="#6b4426" stroke-width="1.6" opacity=".6"/>`
  )
}

function cottage(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-44 0H40V-42H-44Z" fill="#fbf1dc"/><path d="M-56 -38L-2 -80L54 -38Q0 -48 -56 -38Z" fill="#c8553f" opacity=".92"/><path d="M-56 -38L-2 -80L10 -70Q-26 -52 -56 -38Z" fill="#fff" opacity=".18"/><path d="M-30 -30h16v16h-16zM12 -30h16v16H12z" fill="#7fa8b8" opacity=".85"/><path d="M-8 0v-24q7 -8 14 0V0z" fill="#8a5a3a"/><path d="M22 -62v-18h12v28" fill="#9a6a52"/></g>`
}

export function buildScene() {
  const r = rng(29)

  const defs =
    vgrad('paper', [[0, '#fbf6ea'], [1, '#f4ecda']]) +
    bloom('pink', '#f2a7a0') + bloom('blue', '#8ec2dc') + bloom('lemon', '#f6d37a') + bloom('lilac', '#b9a6d8') +
    vgrad('h1', [[0, '#8fb0d0', 0.85], [0.35, '#a8c4dc', 0.5], [1, '#c8d8e0', 0.2]]) +
    vgrad('h2', [[0, '#7fb4a4', 0.88], [0.4, '#a4ccb8', 0.55], [1, '#d4e4cc', 0.3]]) +
    vgrad('h3', [[0, '#8fb86a', 0.9], [0.45, '#b2ce88', 0.66], [1, '#e4e2ac', 0.5]]) +
    vgrad('h4', [[0, '#d8a84e', 0.88], [0.5, '#e4c270', 0.7], [1, '#c89a52', 0.7]])

  const css = `
.breathe{animation:breathe var(--d,18s) ease-in-out infinite alternate;animation-delay:var(--l,0s);transform-box:fill-box;transform-origin:center}
.voyage{animation:voyage var(--d,60s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.bob{animation:bob var(--d,7s) ease-in-out infinite alternate;animation-delay:var(--l,0s);transform-box:fill-box;transform-origin:center}
.bird{animation:bird var(--d,55s) linear infinite;animation-delay:var(--l,0s)}
.flap{animation:flap .8s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center bottom}
.seed{animation:seed var(--d,26s) linear infinite;animation-delay:var(--l,0s)}
.nod{animation:nod var(--d,4s) ease-in-out infinite alternate;animation-delay:var(--l,0s);transform-box:fill-box;transform-origin:center bottom}
@keyframes breathe{from{transform:scale(.94)}to{transform:scale(1.08)}}
@keyframes voyage{from{transform:translateX(-70px)}to{transform:translateX(60px)}}
@keyframes bob{from{transform:translateY(-14px) rotate(-1.4deg)}to{transform:translateY(14px) rotate(1.6deg)}}
@keyframes bird{from{transform:translate(-120px,20px)}to{transform:translate(1760px,-40px)}}
@keyframes flap{from{transform:scaleY(1)}to{transform:scaleY(.35)}}
@keyframes seed{0%{transform:translate(0,0);opacity:0}12%{opacity:1}50%{transform:translate(210px,-130px)}85%{opacity:1}100%{transform:translate(440px,-90px);opacity:0}}
@keyframes nod{from{transform:rotate(-7deg)}to{transform:rotate(8deg)}}
@media (prefers-reduced-motion:reduce){.breathe,.voyage,.bob,.bird,.flap,.seed,.nod{animation:none}}
`

  // Sky: washes bleeding into each other, kept pale in the middle.
  let sky = ''

  for (const [x, y, rx, ry, c, d] of [
    [170, 110, 380, 210, 'blue', 20], [520, 40, 330, 150, 'lilac', 26], [1030, 90, 420, 170, 'blue', 23], [1470, 200, 330, 240, 'pink', 19],
    [330, 330, 300, 130, 'pink', 28], [1240, 360, 340, 140, 'lemon', 24], [790, 430, 420, 120, 'lemon', 31], [1560, 40, 240, 160, 'lilac', 22],
  ]) {
    sky += `<g class="breathe" style="--d:${d}s;--l:${-d / 3}s"><path d="${blob(r, x, y, rx, ry, 0.2, 22)}" fill="url(#${c})"/></g>`
  }

  const sun = `<circle cx="372" cy="214" r="120" fill="url(#lemon)"/><path d="${blob(r, 372, 214, 64, 62, 0.06, 20)}" fill="#ee8a5a" opacity=".6"/><path d="${blob(r, 368, 218, 52, 52, 0.1, 16)}" fill="#f4a460" opacity=".45"/>`

  const f1 = ridgeAt(560, 46, 170, 2.0)
  const f2 = ridgeAt(634, 40, 230, 5.1)
  const f3 = x => ridgeAt(716, 34, 200, 1.1)(x) - 70 * Math.exp(-(((x - 230) / 300) ** 2))
  const f4 = x => ridgeAt(828, 20, 260, 3.6)(x) - 40 * Math.exp(-(((x - 1450) / 280) ** 2))

  const greens = ['#5f9468', '#82ac58', '#4f8276']
  const autumn = ['#d9794a', '#e4a24a', '#b85a4a']
  let midTrees = ''
  let nearTrees = ''

  for (const [x, s] of [[1130, 0.5], [1168, 0.66], [1210, 0.46], [1488, 0.72], [1532, 0.55], [96, 0.5], [128, 0.4]]) {
    midTrees += tree(r, x, f2(x) + 12, s, greens)
  }
  for (const [x, s, c] of [[60, 1.35, greens], [128, 0.95, autumn], [388, 0.8, greens], [1300, 0.9, autumn], [1352, 0.7, greens], [1520, 1.5, greens], [1450, 1.0, autumn]]) {
    nearTrees += tree(r, x, f3(x) + 16, s, c)
  }

  const path = `<path d="M690 930 C760 840 560 826 480 790 C400 756 330 730 262 ${r1(f3(262) + 4)} L282 ${r1(f3(282) + 4)} C380 726 470 742 575 776 C700 814 900 836 880 930Z" fill="#f6ead0" opacity=".78"/>`

  let flowers = ''

  for (let i = 0; i < 56; i++) {
    const x = i % 2 === 0 ? r() * 520 : 1090 + r() * 520
    const y = 806 + r() * 100
    const c = ['#d9584a', '#fff7e8', '#8a6cc0', '#e8843a'][Math.floor(r() * 4)]

    flowers += `<g class="nod" style="--d:${r1(3 + r() * 3)}s;--l:${r1(-r() * 4)}s"><path d="M${r1(x)} ${r1(y + 22)}q${r1(-4 + r() * 8)} -10 0 -22" stroke="#6a8a46" stroke-width="1.8" fill="none"/><path d="${blob(r, x, y, 4 + r() * 5, 4 + r() * 4, 0.3, 8)}" fill="${c}" opacity=".85"/></g>`
  }

  let splatter = ''

  for (let i = 0; i < 90; i++) {
    const x = r() < 0.5 ? r() * 480 : 1120 + r() * 480
    const y = r() * 520

    splatter += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(0.8 + r() * r() * 4.5)}" fill="${['#8ec2dc', '#f2a7a0', '#b9a6d8', '#e8b85a'][i % 4]}" opacity="${r1(0.3 + r() * 0.4)}"/>`
  }

  let grain = ''

  for (let i = 0; i < 170; i++) {
    grain += `M${r1(r() * W)} ${r1(r() * H)}h${r1(0.6 + r() * 2.4)}`
  }

  const bird = (y, s, d, l) => `<g class="bird" style="--d:${d}s;--l:${l}s"><g transform="translate(0 ${y}) scale(${s})"><g class="flap"><path d="M-22 -4 Q-9 -14 0 0 Q10 -15 24 -7" stroke="#4a5670" stroke-width="3.2" fill="none" stroke-linecap="round"/></g></g></g>`

  let seeds = ''

  for (let i = 0; i < 12; i++) {
    const x = r1(i % 2 === 0 ? 40 + r() * 420 : 900 + r() * 520)
    const y = r1(690 + r() * 190)

    seeds += `<g class="seed" style="--d:${r1(20 + r() * 20)}s;--l:${r1(-r() * 38)}s"><g transform="translate(${x} ${y})"><path d="M0 0L-7 -9M0 0L0 -12M0 0L7 -9M0 0L-10 -3M0 0L10 -3M0 0V9" stroke="#a89878" stroke-width="1" opacity=".75"/><circle cy="10" r="1.8" fill="#8a6a42"/></g></g>`
  }

  const body =
    `<rect width="${W}" height="${H}" fill="url(#paper)"/>` +
    sky +
    sun +
    splatter +
    `<g class="voyage" style="--d:90s;--l:-30s"><g class="bob" style="--d:9s;--l:-3s"><g transform="translate(640 292) scale(.34)" opacity=".8">${balloon(r)}</g></g></g>` +
    hill(r, f1, 'h1', '#4f7090') +
    hill(r, f2, 'h2', '#3f7468') +
    midTrees +
    hill(r, f3, 'h3', '#4f7a38') +
    cottage(272, r1(f3(272) + 8), 1.05) +
    nearTrees +
    hill(r, f4, 'h4', '#9a6a28') +
    path +
    flowers +
    `<g class="voyage" style="--d:64s"><g class="bob"><g transform="translate(1118 262) scale(1.06)">${balloon(r)}</g></g></g>` +
    bird(180, 1, 52, -14) + bird(214, 0.75, 58, -17) + bird(130, 0.6, 66, -44) +
    seeds +
    `<path d="${grain}" stroke="#8a744e" stroke-width="1.2" stroke-linecap="round" opacity=".22"/>`

  return svg(defs, css, body)
}
