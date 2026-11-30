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

// A bushy clump of leaves around (x, y).
function bush(r, x, y, s, colors) {
  let g = ''

  for (let i = 0; i < 7; i++) {
    g += `<circle cx="${r1(x + (r() - 0.5) * 60 * s)}" cy="${r1(y + (r() - 0.6) * 30 * s)}" r="${r1((14 + r() * 14) * s)}" fill="${colors[Math.floor(r() * colors.length)]}"/>`
  }

  return g
}

// A rock wall from a list of edge points: filled, striped with strata, capped with greenery.
function cliff(r, id, edge, rock, strata, greens) {
  const outline = `M${edge.map(([x, y]) => `${x} ${y}`).join(' L')} Z`
  let lines = ''
  const xs = edge.map(p => p[0])
  const ys = edge.map(p => p[1])
  const [x0, x1, y0] = [Math.min(...xs), Math.max(...xs), Math.min(...ys)]

  for (let y = y0 + 30; y < H; y += 38 + r() * 26) {
    let x = x0
    let d = `M${r1(x)} ${r1(y)}`

    while (x < x1) {
      x += 30 + r() * 60
      d += ` L${r1(x)} ${r1(y + (r() - 0.5) * 18)}`
    }
    lines += `<path d="${d}" stroke="${strata[Math.floor(r() * strata.length)]}" stroke-width="${r1(5 + r() * 12)}" fill="none" opacity=".55"/>`
  }

  let cracks = ''

  for (let i = 0; i < 18; i++) {
    cracks += `M${r1(x0 + r() * (x1 - x0))} ${r1(y0 + r() * (H - y0))}l${r1(-8 + r() * 16)} ${r1(20 + r() * 44)}l${r1(-10 + r() * 20)} ${r1(14 + r() * 24)}`
  }

  return `<clipPath id="${id}"><path d="${outline}"/></clipPath><path d="${outline}" fill="${rock}"/><g clip-path="url(#${id})">${lines}<path d="${cracks}" stroke="#2a2018" stroke-width="2.4" fill="none" opacity=".28"/></g>`
}

// Leaves along the top of a cliff: a run of points, a bush or two at each.
function crown(r, points, s, colors) {
  return points.map(([x, y]) => bush(r, x, y, s, colors) + bush(r, x + 34 * s, y + 8, s * 0.7, colors)).join('')
}

// A falling sheet of water between x - w/2 and x + w/2. Streaks repeat every PERIOD, so
// sliding them down by one period loops without a seam.
function fall(r, id, x, top, bottom, w, speed) {
  const PERIOD = 180
  const shape = `M${x - w * 0.36} ${top} Q${x} ${top - 8} ${x + w * 0.36} ${top} C${x + w * 0.44} ${top + 90} ${x + w * 0.46} ${bottom - 120} ${x + w * 0.62} ${bottom} L${x - w * 0.62} ${bottom} C${x - w * 0.46} ${bottom - 120} ${x - w * 0.44} ${top + 90} ${x - w * 0.36} ${top}Z`
  const one = []

  for (let i = 0; i < Math.round(w / 9); i++) {
    one.push({ x: r1(x - w * 0.55 + r() * w * 1.1), y: r() * PERIOD, h: 34 + r() * 76 })
  }

  // Streaks are grouped into three paints so the whole run stays short.
  const paint = (which, color, width, opacity) => {
    let d = ''

    for (let k = -2; k < Math.ceil((bottom - top) / PERIOD) + 1; k++) {
      for (const s of one.filter((_, i) => i % 3 === which)) {
        d += `M${s.x} ${Math.round(top + k * PERIOD + s.y)}v${Math.round(s.h)}`
      }
    }

    return `<path d="${d}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" fill="none" opacity="${opacity}"/>`
  }
  const water = paint(0, '#ffffff', 6, 0.75) + paint(1, '#ffffff', 2.6, 0.9) + paint(2, '#6ab8d0', 4.5, 0.65)

  return `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="url(#falling)"/><g clip-path="url(#${id})"><g class="pour" style="--d:${speed}s">${water}</g></g><path d="M${x - w * 0.36} ${top} Q${x} ${top - 8} ${x + w * 0.36} ${top}" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>`
}

// Spray rising from the foot of a fall.
function spray(r, x, y, w, n) {
  let g = ''

  for (let i = 0; i < n; i++) {
    g += `<g class="spray" style="--d:${r1(4 + r() * 4)}s;--l:${r1(-r() * 8)}s"><circle cx="${r1(x + (r() - 0.5) * w)}" cy="${r1(y + (r() - 0.5) * 36)}" r="${r1(30 + r() * 46)}" fill="url(#puff)"/></g>`
  }

  return g
}

function fern(x, y, s, flip, color) {
  let g = ''

  for (const [a, len] of [[-70, 150], [-42, 190], [-14, 170], [14, 130]]) {
    let leaflets = ''

    for (let i = 1; i < 11; i++) {
      const t = i / 11
      const px = r1(len * t)
      const py = r1(-34 * Math.sin(t * 2.2))
      const l = r1(30 * (1 - t) + 6)

      leaflets += `M${px} ${py}q${l * 0.2} ${-l * 0.7} ${l * 0.8} ${-l}q0 ${l * 0.7} ${-l * 0.8} ${l}M${px} ${py}q${l * 0.4} ${l * 0.6} ${l} ${l * 0.7}q${-l * 0.3} ${-l * 0.7} ${-l} ${-l * 0.7}`
    }
    g += `<g transform="rotate(${a + 4})"><path d="${leaflets}" fill="${color}"/><path d="M0 0Q${len * 0.5} -40 ${len} ${r1(-34 * Math.sin(2.2))}" stroke="${color}" stroke-width="4" fill="none"/></g>`
  }

  return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><g class="frond">${g}</g></g>`
}

export function buildScene() {
  const r = rng(97)

  const defs =
    vgrad('sky', [[0, '#8fd0f0'], [0.6, '#cdecf4'], [1, '#f2f4e0']]) +
    vgrad('falling', [[0, '#bfe6ee'], [0.5, '#98d2e0'], [1, '#dff4f6']]) +
    vgrad('pool', [[0, '#a6e0dc'], [0.4, '#4fb4b4'], [1, '#1f6f80']]) +
    rgrad('puff', '#ffffff', 0.85) + rgrad('sunny', '#fff6cc', 0.9)

  const css = `
.pour{animation:pour var(--d,1.6s) linear infinite}
.spray{animation:spray var(--d,6s) ease-out infinite;animation-delay:var(--l,0s);transform-box:fill-box;transform-origin:center}
.cloud{animation:cloud var(--d,120s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.bow{animation:bow 9s ease-in-out infinite alternate}
.bird{animation:bird var(--d,40s) linear infinite;animation-delay:var(--l,0s)}
.flap{animation:flap .7s ease-in-out infinite alternate}
.ring{animation:ring var(--d,5s) ease-out infinite;animation-delay:var(--l,0s);transform-box:fill-box;transform-origin:center}
.glint{animation:glint var(--d,4s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.frond{animation:frond 6s ease-in-out infinite alternate}
.butter{animation:butter var(--d,16s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.beat{animation:beat .28s ease-in-out infinite alternate}
@keyframes pour{from{transform:translateY(0)}to{transform:translateY(180px)}}
@keyframes spray{0%{transform:translateY(20px) scale(.6);opacity:0}35%{opacity:.95}100%{transform:translateY(-70px) scale(1.35);opacity:0}}
@keyframes cloud{from{transform:translateX(-90px)}to{transform:translateX(140px)}}
@keyframes bow{from{opacity:.55}to{opacity:1}}
@keyframes bird{from{transform:translate(-140px,40px)}50%{transform:translate(800px,-30px)}to{transform:translate(1760px,20px)}}
@keyframes flap{from{transform:scaleY(1)}to{transform:scaleY(-.45)}}
@keyframes ring{0%{transform:scale(.3);opacity:.9}100%{transform:scale(1.5);opacity:0}}
@keyframes glint{from{opacity:.15;transform:translateX(-8px)}to{opacity:.85;transform:translateX(10px)}}
@keyframes frond{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}
@keyframes butter{0%{transform:translate(0,0)}30%{transform:translate(90px,-60px)}65%{transform:translate(180px,10px)}100%{transform:translate(120px,-90px)}}
@keyframes beat{from{transform:scaleX(1)}to{transform:scaleX(.25)}}
@media (prefers-reduced-motion:reduce){.pour,.spray,.cloud,.bow,.bird,.flap,.ring,.glint,.frond,.butter,.beat{animation:none}}
`

  const cloud = (x, y, s, d, l) => `<g class="cloud" style="--d:${d}s;--l:${l}s"><g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".92"><circle cx="-62" cy="8" r="34"/><circle cx="-14" cy="-10" r="48"/><circle cx="42" cy="2" r="36"/><rect x="-96" y="6" width="176" height="36" rx="18"/></g></g>`

  // Far ridges fading into the haze through the middle of the gorge.
  const far =
    `<path d="M200 640 L330 430 L420 490 L540 340 L660 470 L760 420 L900 560 L1040 480 L1180 640Z" fill="#a8cbd8"/>` +
    `<path d="M260 680 L420 520 L520 590 L650 500 L800 610 L930 540 L1120 690Z" fill="#86b8b4"/>` +
    `<ellipse cx="700" cy="640" rx="560" ry="70" fill="url(#puff)"/>`

  let farWoods = ''

  for (let i = 0; i < 60; i++) {
    const x = 280 + r() * 860
    const y = 660 + Math.sin(x / 90) * 14 + r() * 26

    farWoods += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(12 + r() * 18)}" fill="${r() > 0.5 ? '#68a086' : '#7ab090'}"/>`
  }

  const greens = ['#4f9248', '#6aae52', '#387a40', '#86c05a']
  const deep = ['#2f6a3a', '#437f40', '#255a34']

  const leftWall =
    cliff(r, 'cl1', [[0, 190], [110, 176], [168, 232], [262, 244], [300, 330], [286, 440], [340, 520], [322, 640], [392, 730], [410, 920], [0, 920]], '#a8855e', ['#8a6848', '#c4a276', '#755640'], greens) +
    fall(r, 'f2', 196, 246, 760, 58, 1.9) +
    crown(r, [[10, 182], [74, 168], [150, 222], [232, 240]], 1.15, greens) +
    crown(r, [[286, 424], [44, 520], [330, 636], [40, 690]], 0.75, deep)

  const rightWall =
    cliff(r, 'cr1', [[1600, 96], [1500, 110], [1452, 180], [1370, 190], [1330, 262], [1230, 270], [1196, 250], [1096, 262], [1050, 340], [1078, 452], [1018, 548], [1050, 640], [978, 742], [990, 920], [1600, 920]], '#9c7a58', ['#7c5c40', '#b8966c', '#644832'], greens) +
    fall(r, 'f1', 1200, 270, 756, 150, 1.4) +
    crown(r, [[1560, 100], [1480, 112], [1400, 184], [1330, 250], [1096, 258], [1030, 556]], 1.2, greens) +
    crown(r, [[1070, 380], [1420, 430], [1520, 300], [1372, 600], [1010, 700], [1520, 640]], 0.85, deep)

  const bands = ['#f26d6d', '#f6a24a', '#f4e05a', '#72c872', '#5aa8e8', '#8a74d0']
  const rainbow = `<g class="bow"><g fill="none" stroke-width="11" opacity=".34">${bands.map((c, i) => `<path d="M${560 + i * 11} 760 A${430 - i * 11} ${430 - i * 11} 0 0 1 ${1420 - i * 11} 760" stroke="${c}"/>`).join('')}</g></g>`

  const water = `<path d="M0 752 Q300 730 640 748 Q900 730 1180 752 Q1400 738 1600 750 V900 H0Z" fill="url(#pool)"/>`

  let ripples = ''

  for (let i = 0; i < 5; i++) {
    const [x, y] = [[1200, 778], [1130, 786], [1285, 784], [196, 776], [230, 786]][i]

    ripples += `<g class="ring" style="--d:${r1(3.4 + r() * 2)}s;--l:${r1(-r() * 4)}s"><ellipse cx="${x}" cy="${y}" rx="90" ry="17" fill="none" stroke="#fff" stroke-width="3"/></g>`
  }
  for (let i = 0; i < 34; i++) {
    ripples += `<g class="glint" style="--d:${r1(2.6 + r() * 4)}s;--l:${r1(-r() * 5)}s"><path d="M${r1(r() * 1560)} ${r1(790 + r() * 100)}h${r1(16 + r() * 54)}" stroke="#e6fbf8" stroke-width="2.8" stroke-linecap="round"/></g>`
  }

  let rocks = ''

  for (const [x, y, s] of [[330, 796, 1.1], [392, 820, 0.7], [960, 800, 1.25], [1040, 826, 0.75], [1360, 784, 1], [90, 812, 1.4], [1500, 830, 1.5], [660, 868, 0.8]]) {
    rocks += `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="14" rx="66" ry="12" fill="#e8fbfa" opacity=".5"/><path d="M-58 14C-56 -16 -30 -34 -2 -30C30 -40 56 -10 58 14Z" fill="#7a6a58"/><path d="M-40 -10C-26 -28 -2 -30 14 -26C-2 -18 -20 -16 -40 -10Z" fill="#72a24c"/></g>`
  }

  const bird = (y, s, d, l, c) => `<g class="bird" style="--d:${d}s;--l:${l}s"><g transform="translate(0 ${y}) scale(${s})"><g class="flap"><path d="M0 0 Q-10 -22 -36 -24 Q-22 -8 -10 3Z M2 0 Q8 -22 30 -30 Q20 -10 12 3Z" fill="${c}"/></g><path d="M-20 5Q0 -6 22 0Q10 9 -4 8L-30 12L-18 6Z" fill="${c}"/></g></g>`

  const butterfly = (x, y, c, d, l) => `<g class="butter" style="--d:${d}s;--l:${l}s"><g transform="translate(${x} ${y})"><g class="beat"><path d="M0 0C-18 -24 -30 -6 -12 2C-26 12 -12 22 0 4C12 22 26 12 12 2C30 -6 18 -24 0 0Z" fill="${c}"/></g><path d="M0 -8V10" stroke="#3a2a1a" stroke-width="2.4" stroke-linecap="round"/></g></g>`

  const body =
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>` +
    `<circle cx="470" cy="150" r="230" fill="url(#sunny)"/><circle cx="470" cy="150" r="56" fill="#fffbe4"/>` +
    cloud(780, 130, 1.1, 150, 0) + cloud(250, 90, 0.75, 180, -60) + cloud(1240, 100, 0.9, 130, -40) +
    far +
    '<path d="M240 672 Q460 650 660 682 Q900 678 1120 668 V770 H240Z" fill="#82b494"/><path d="M240 718 Q520 696 760 728 Q940 744 1120 710 V770 H240Z" fill="#5c9a78"/>' +
    farWoods +
    leftWall +
    rightWall +
    water +
    ripples +
    spray(r, 1200, 744, 210, 12) +
    spray(r, 196, 748, 110, 5) +
    rainbow +
    rocks +
    bird(220, 0.85, 36, -8, '#2f4a5a') + bird(262, 0.6, 42, -12, '#2f4a5a') + bird(330, 0.75, 52, -33, '#c8482f') +
    '<path d="M0 838 Q190 824 390 850 Q540 868 640 900 H0Z" fill="#6fa652"/><path d="M0 866 Q200 852 360 878 Q450 892 500 900 H0Z" fill="#548a42"/>' +
    fern(-10, 900, 1.35, false, '#2f7038') + fern(70, 930, 1, false, '#4a9040') + fern(1610, 900, 1.45, true, '#2f7038') + fern(1520, 936, 1, true, '#4a9040') +
    butterfly(330, 700, '#f6a03a', 17, -4) + butterfly(1240, 840, '#7a8ae8', 21, -11)

  return svg(defs, css, body)
}
