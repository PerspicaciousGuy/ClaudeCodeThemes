// Vector art on a 1600x900 canvas.
// Pure SVG + CSS animation: no script, nothing loaded.

const W = 1600
const H = 900
const HY = 470 // the horizon
const VX = 800 // where the tulip rows meet

const P = {
  sky: [[0, '#79bde6'], [0.55, '#bfe0f0'], [1, '#f6f1dc']],
  cloud: '#ffffff',
  far: '#9fbf9a', farDark: '#82a583',
  grass: ['#89bd5c', '#5e9a44'],
  water: ['#8fc9e0', '#5fa5c8'],
  bank: '#6d8f45',
  tulips: ['#e23b4e', '#f6c933', '#f07aae', '#8e52c4', '#fff3e8', '#ff8a3d'],
  stem: '#3f7d36',
  wood: '#8a5a34', woodDark: '#5f3b20', cream: '#f4ead2', brick: '#b5533a', cap: '#3f5870',
}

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

function vgrad(id, stops) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`
}

function rgrad(id, color, inner = 0.7) {
  return `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${inner}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`
}

const r1 = n => Math.round(n * 10) / 10

function cloud(x, y, s, cls, delay) {
  return `<g class="${cls}" style="--l:${delay}s"><g transform="translate(${x} ${y}) scale(${s})" fill="${P.cloud}" opacity=".92"><ellipse cx="0" cy="0" rx="90" ry="26"/><ellipse cx="-40" cy="-18" rx="50" ry="30"/><ellipse cx="26" cy="-26" rx="58" ry="36"/><ellipse cx="70" cy="-6" rx="42" ry="24"/></g></g>`
}

function farLand(r) {
  let trees = ''

  for (let x = -20; x < W + 30; x += 34 + r() * 26) {
    const h = 20 + r() * 26

    trees += `<ellipse cx="${r1(x)}" cy="${r1(HY - h * 0.35)}" rx="${r1(16 + r() * 12)}" ry="${r1(h)}" fill="${r() < 0.4 ? P.farDark : P.far}"/>`
  }

  return `<rect y="${HY - 12}" width="${W}" height="14" fill="${P.far}"/>${trees}<path d="M1130 ${HY - 16}V${HY - 54}L1141 ${HY - 70}L1152 ${HY - 54}V${HY - 16}Z" fill="#b9a99a"/><path d="M1138 ${HY - 70}L1141 ${HY - 92}L1144 ${HY - 70}Z" fill="${P.cap}"/>`
}

function windmill(x, base) {
  const top = base - 190
  const hubY = top - 6
  let sails = ''

  for (let i = 0; i < 4; i++) {
    sails += `<g transform="rotate(${i * 90} ${x} ${hubY})"><rect x="${x - 4}" y="${hubY - 168}" width="8" height="160" fill="${P.woodDark}"/><rect x="${x + 4}" y="${hubY - 160}" width="34" height="96" fill="${P.cream}" opacity=".9"/><path d="M${x + 4} ${hubY - 160}V${hubY - 64}M${x + 15} ${hubY - 160}V${hubY - 64}M${x + 26} ${hubY - 160}V${hubY - 64}M${x + 4} ${hubY - 128}H${x + 38}M${x + 4} ${hubY - 96}H${x + 38}" stroke="${P.woodDark}" stroke-width="2"/></g>`
  }

  return (
    `<ellipse cx="${x}" cy="${base + 3}" rx="96" ry="9" fill="#2b4a1f" opacity=".3"/>` +
    `<path d="M${x - 62} ${base}L${x - 36} ${top}H${x + 36}L${x + 62} ${base}Z" fill="${P.brick}"/>` +
    `<path d="M${x - 62} ${base}L${x - 36} ${top}H${x - 8}L${x - 22} ${base}Z" fill="#000" opacity=".12"/>` +
    `<path d="M${x - 46} ${base - 70}H${x + 46}M${x - 40} ${base - 120}H${x + 40}" stroke="#8c3f2b" stroke-width="3"/>` +
    `<rect x="${x - 12}" y="${base - 46}" width="24" height="46" rx="12" fill="${P.woodDark}"/>` +
    `<path d="M${x - 44} ${top}Q${x} ${top - 46} ${x + 44} ${top}Z" fill="${P.cap}"/>` +
    `<g class="sails" style="transform-origin:${x}px ${hubY}px">${sails}</g>` +
    `<circle cx="${x}" cy="${hubY}" r="9" fill="${P.woodDark}"/><circle cx="${x}" cy="${hubY}" r="3.5" fill="${P.cream}"/>`
  )
}

function canal() {
  const y0 = 528
  const y1 = 584
  let lines = ''

  for (let i = 0; i < 9; i++) lines += `M${60 + i * 190} ${y0 + 12 + (i % 3) * 14}h${70 + (i % 2) * 40}`

  return (
    `<rect y="${y0 - 6}" width="${W}" height="${y1 - y0 + 12}" fill="${P.bank}"/>` +
    `<rect y="${y0}" width="${W}" height="${y1 - y0}" fill="url(#water)"/>` +
    `<g class="ripple"><path d="${lines}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/></g>` +
    `<rect y="${y1}" width="${W}" height="6" fill="${P.stem}" opacity=".5"/>`
  )
}

function boat(x, y) {
  return (
    `<g transform="translate(${x} ${y})"><g class="boat">` +
    `<g class="bob"><path d="M-46 0H46L34 18H-34Z" fill="${P.wood}"/><path d="M-46 0H46L43 6H-43Z" fill="${P.woodDark}"/>` +
    `<rect x="-2" y="-62" width="4" height="62" fill="${P.woodDark}"/><path d="M4 -60L44 -8H4Z" fill="${P.cream}"/><path d="M-4 -52L-30 -8H-4Z" fill="#e8ddc2"/><path d="M0 -62l16 6l-16 5Z" fill="#e23b4e"/></g>` +
    `</g><ellipse cx="0" cy="20" rx="44" ry="4" fill="#fff" opacity=".35"/></g>`
  )
}

// Tulip rows in perspective: wedges that meet at (VX, HY), each with bands of flowers that sway together.
function field(r) {
  const rays = []

  for (let b = -1500; b <= 3100; b += 170) rays.push(b)

  let wedges = ''
  let bands = ['', '', '', '', '', '', '']

  rays.forEach((b, i) => {
    const color = P.tulips[i % P.tulips.length]
    const left = b
    const right = b + 92
    // The row's wedge: from the horizon point to the bottom edge.
    wedges += `<path d="M${VX} ${HY}L${left} ${H + 40}L${right} ${H + 40}Z" fill="${color}" opacity=".78"/>`

    for (let k = 0; k < bands.length; k++) {
      const t = 0.2 + (k / (bands.length - 1)) * 0.8 // 0 at the horizon, 1 at the bottom
      const depth = Math.pow(t, 1.7) * 1.2 + 0.1
      const y = HY + (H + 40 - HY) * Math.pow(t, 1.7) * 1.02 + 6
      const cx = VX + ((left + right) / 2 - VX) * (y - HY) / (H + 40 - HY)

      if (cx < -40 || cx > W + 40 || y > H + 30 || y < 610) continue

      const n = 1 + (k > 3 ? 1 : 0)

      for (let j = 0; j < n; j++) {
        const px = cx + (j - (n - 1) / 2) * 30 * depth + (r() - 0.5) * 8 * depth
        const s = 0.22 + depth * 0.7

        bands[k] += `<g transform="translate(${r1(px)} ${r1(y)}) scale(${r1(s)})"><path d="M0 0V-34" stroke="${P.stem}" stroke-width="4"/><path d="M0 -4Q-14 -20 -16 -30Q-4 -22 0 -4Z" fill="${P.stem}"/><path d="M-10 -40Q-12 -58 0 -64Q12 -58 10 -40Q0 -34 -10 -40Z" fill="${color}"/><path d="M-10 -40Q-14 -52 -7 -60Q-2 -52 -3 -38Z" fill="#fff" opacity=".28"/></g>`
      }
    }
  })

  const swayed = bands
    .map((g, k) => `<g class="sway" style="--d:${r1(2.6 + k * 0.45)}s;--l:${r1(-k * 0.7)}s">${g}</g>`)
    .join('')

  return { ground: `<rect y="${HY}" width="${W}" height="${H - HY}" fill="url(#grass)"/>${wedges}`, flowers: swayed }
}

function birds() {
  const flock = [[0, 150, 0], [46, 176, -1.2], [-34, 198, -2.1]]
  const one = ([dx, dy, l]) => `<g transform="translate(${dx} ${dy})"><g class="flap" style="--l:${l}s"><path d="M-14 0Q-7 -9 0 0Q7 -9 14 0" fill="none" stroke="#3b4a5c" stroke-width="3" stroke-linecap="round"/></g></g>`

  return `<g class="pass">${flock.map(one).join('')}</g>`
}

export function buildScene() {
  const r = rng(71)

  const defs =
    vgrad('sky', P.sky) +
    vgrad('grass', [[0, P.grass[0]], [1, P.grass[1]]]) +
    vgrad('water', [[0, P.water[0]], [1, P.water[1]]]) +
    rgrad('sunglow', '#fff6c4', 0.9)

  const classes = ['cloud', 'cloud2', 'sails', 'sway', 'boat', 'bob', 'ripple', 'pass', 'flap']
  const css = `
.cloud{animation:cloud 70s ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.cloud2{animation:cloud 90s ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.sails{animation:spin 60s linear infinite}
.sway{animation:sway var(--d,3s) ease-in-out infinite alternate;animation-delay:var(--l,0s);transform-box:fill-box;transform-origin:50% 100%}
.boat{animation:boat 52s ease-in-out infinite alternate}
.bob{animation:bob 3.4s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 100%}
.ripple{animation:ripple 7s ease-in-out infinite alternate}
.pass{animation:pass 38s linear infinite}
.flap{animation:flap .9s ease-in-out infinite alternate;animation-delay:var(--l,0s);transform-box:fill-box;transform-origin:center}
@keyframes cloud{from{transform:translateX(-60px)}to{transform:translateX(80px)}}
@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
@keyframes sway{from{transform:skewX(-2.4deg)}to{transform:skewX(2.4deg)}}
@keyframes boat{from{transform:translateX(-330px)}to{transform:translateX(330px)}}
@keyframes bob{from{transform:rotate(-1.6deg)}to{transform:rotate(1.6deg)}}
@keyframes ripple{from{transform:translateX(-18px)}to{transform:translateX(18px)}}
@keyframes pass{0%{transform:translateX(-140px);opacity:0}8%{opacity:1}92%{opacity:1}100%{transform:translateX(1780px);opacity:0}}
@keyframes flap{from{transform:scaleY(1)}to{transform:scaleY(-.5)}}
@media (prefers-reduced-motion:reduce){${classes.map(c => '.' + c).join(',')}{animation:none}}
`

  const { ground, flowers } = field(r)
  const body =
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>` +
    `<circle cx="1180" cy="220" r="220" fill="url(#sunglow)"/><circle cx="1180" cy="220" r="40" fill="#fff8d6"/>` +
    cloud(300, 150, 1.2, 'cloud', 0) +
    cloud(780, 250, 0.9, 'cloud2', -30) +
    cloud(1340, 130, 1.0, 'cloud', -50) +
    farLand(r) +
    ground +
    windmill(470, 512) +
    canal() +
    boat(900, 548) +
    flowers +
    `<g>${birds()}</g>`

  return svg(defs, css, body)
}
