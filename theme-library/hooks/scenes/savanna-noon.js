// Savanna Noon: an original bright day on the savanna. A pale sky with a high
// sun, hazy hills, golden grass in bands, flat-topped acacias, two giraffes and
// a distant elephant on the move, heat shimmer, drifting dust and a flock of birds.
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

function band(base, amp, seed, fill) {
  const r = rng(seed)
  const p1 = r() * 6.28
  const p2 = r() * 6.28
  let d = `M-10 ${H}`

  for (let x = -10; x <= W + 10; x += 16) {
    d += ` L${x} ${(base - amp * (0.6 * Math.sin(x / 300 + p1) + 0.4 * Math.sin(x / 120 + p2))).toFixed(0)}`
  }

  return `<path d="${d} L${W + 10} ${H} Z" fill="${fill}"/>`
}

// An acacia: thin trunk with forks and a flat layered canopy.
function acacia(x, y, s, fill) {
  return (
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    `<path d="M-6 0 Q-4 -60 -10 -110 Q-30 -140 -70 -150 M-10 -110 Q4 -140 40 -156" fill="none" stroke="#4a3624" stroke-width="9" stroke-linecap="round"/>` +
    `<path d="M-6 0 Q-2 -60 8 -112" fill="none" stroke="#4a3624" stroke-width="10" stroke-linecap="round"/>` +
    `<ellipse cx="-4" cy="-170" rx="120" ry="22" fill="${fill}"/><ellipse cx="-50" cy="-158" rx="70" ry="16" fill="${fill}"/><ellipse cx="50" cy="-160" rx="74" ry="16" fill="${fill}"/>` +
    '</g>'
  )
}

// A giraffe walking right, drawn in one flat color with spots.
function giraffe(s, fill, spot) {
  let legs = ''

  for (const [x, ph] of [[-44, 0], [-26, 1], [30, 1], [48, 0]]) {
    legs += `<rect class="${ph ? 'lg1' : 'lg2'}" x="${x}" y="14" width="9" height="86" fill="${fill}"/>`
  }

  return (
    `<g transform="scale(${s})">` +
    legs +
    `<ellipse cx="0" cy="0" rx="64" ry="30" fill="${fill}"/>` +
    `<polygon points="38,-14 66,-14 98,-150 80,-154" fill="${fill}"/>` +
    `<ellipse cx="94" cy="-158" rx="22" ry="11" transform="rotate(-18 94 -158)" fill="${fill}"/>` +
    `<path d="M84 -166 l-4 -16 M94 -168 l2 -16" stroke="${fill}" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M-62 -6 Q-84 20 -78 54" fill="none" stroke="${fill}" stroke-width="5" stroke-linecap="round"/>` +
    `<circle cx="-24" cy="-6" r="8" fill="${spot}"/><circle cx="6" cy="8" r="9" fill="${spot}"/><circle cx="30" cy="-8" r="7" fill="${spot}"/><circle cx="72" cy="-60" r="6" fill="${spot}"/><circle cx="84" cy="-100" r="5" fill="${spot}"/>` +
    '</g>'
  )
}

const CSS = `
.g1{animation:go 150s linear infinite}
.g2{animation:go 190s linear infinite}
.el{animation:go 260s linear infinite}
.lg1{animation:step 1.8s ease-in-out infinite alternate;transform-origin:center top;transform-box:fill-box}
.lg2{animation:step 1.8s ease-in-out infinite alternate-reverse;transform-origin:center top;transform-box:fill-box}
.bd{animation:fly 52s linear infinite}
.hz{animation:hz 6s ease-in-out infinite alternate}
.dt{animation:dust 20s linear infinite}
.sun{animation:sun 9s ease-in-out infinite alternate}
@keyframes go{from{transform:translateX(-300px)}to{transform:translateX(1900px)}}
@keyframes step{from{transform:rotate(-12deg)}to{transform:rotate(12deg)}}
@keyframes fly{from{transform:translate(-100px,0)}to{transform:translate(1800px,-70px)}}
@keyframes hz{from{opacity:.25}to{opacity:.6}}
@keyframes dust{from{transform:translate(0,0)}to{transform:translate(160px,-60px)}}
@keyframes sun{from{opacity:.85}to{opacity:1}}
@media (prefers-reduced-motion:reduce){.g1,.g2,.el,.lg1,.lg2,.bd,.hz,.dt,.sun{animation:none}}
`

export function buildScene() {
  const rand = rng(61)
  const defs =
    '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe0f0"/><stop offset=".6" stop-color="#e9f0e2"/><stop offset="1" stop-color="#f6e8bd"/></linearGradient>' +
    '<radialGradient id="sg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe4" stop-opacity=".95"/><stop offset=".4" stop-color="#fff4c4" stop-opacity=".4"/><stop offset="1" stop-color="#fff4c4" stop-opacity="0"/></radialGradient>' +
    '<filter id="mb" x="-20%" y="-80%" width="140%" height="260%"><feGaussianBlur stdDeviation="14"/></filter>'

  let out = `<rect width="${W}" height="${H}" fill="url(#sky)"/>`

  out += '<g class="sun"><circle cx="1250" cy="170" r="260" fill="url(#sg)"/></g><circle cx="1250" cy="170" r="48" fill="#fffdf0"/>'

  // Thin clouds.
  out += '<ellipse cx="420" cy="150" rx="260" ry="14" fill="#fff" fill-opacity=".7"/><ellipse cx="760" cy="230" rx="200" ry="10" fill="#fff" fill-opacity=".6"/><ellipse cx="1000" cy="110" rx="180" ry="9" fill="#fff" fill-opacity=".55"/>'

  // Hazy hills and golden grass bands.
  out += band(500, 36, 3, '#cfc09a') + band(540, 30, 8, '#c4b184')
  out += '<g class="hz" filter="url(#mb)"><ellipse cx="800" cy="548" rx="900" ry="22" fill="#fff6d8"/></g>'
  out += '<g class="el"><g transform="translate(0 540)"><ellipse cx="0" cy="0" rx="34" ry="20" fill="#8a7a62"/><rect x="-24" y="8" width="8" height="30" fill="#8a7a62"/><rect x="-6" y="8" width="8" height="30" fill="#8a7a62"/><rect x="12" y="8" width="8" height="30" fill="#8a7a62"/><rect x="26" y="8" width="8" height="30" fill="#8a7a62"/><path d="M34 -8 Q52 4 46 30" fill="none" stroke="#8a7a62" stroke-width="9" stroke-linecap="round"/><circle cx="36" cy="-8" r="13" fill="#8a7a62"/></g></g>'
  out += acacia(600, 600, 0.45, '#8aa05a') + acacia(1010, 590, 0.38, '#8aa05a')
  out += band(620, 28, 14, '#dbb860') + band(700, 26, 20, '#cfa64c')

  // Giraffes at mid distance.
  out += `<g class="g1"><g transform="translate(0 640)">${giraffe(0.62, '#c08a3e', '#7a4f22')}</g></g>`
  out += `<g class="g2" style="animation-delay:-60s"><g transform="translate(0 676)">${giraffe(0.5, '#b9833a', '#76491f')}</g></g>`

  out += band(790, 22, 27, '#c29a40')
  // Grass tufts.
  for (let i = 0; i < 90; i++) {
    const x = Math.round(rand() * W)
    const y = 700 + Math.round(rand() * 190)
    const h = 8 + y / 60

    out += `<path d="M${x} ${y}l-4 -${h.toFixed(0)}M${x} ${y}l1 -${(h + 4).toFixed(0)}M${x} ${y}l5 -${(h - 2).toFixed(0)}" stroke="#9a7424" stroke-width="2" stroke-linecap="round" fill="none"/>`
  }

  // Big acacias framing the sides.
  out += acacia(110, 880, 1.5, '#5e7e3a') + acacia(1520, 890, 1.7, '#5a7a38')
  out += band(860, 14, 33, '#a98332')

  // Dust motes and a flock of birds.
  for (let i = 0; i < 24; i++) {
    out += `<circle class="dt" cx="${Math.round(rand() * W)}" cy="${700 + Math.round(rand() * 180)}" r="${(1.4 + rand() * 2).toFixed(1)}" fill="#fff4cc" fill-opacity=".6" style="animation-delay:${(-rand() * 20).toFixed(1)}s"/>`
  }

  const bird = (x, y, s) => `<path d="M${x} ${y}q${7 * s} ${-8 * s} ${14 * s} 0q${7 * s} ${-8 * s} ${14 * s} 0" fill="none" stroke="#5a4a30" stroke-width="2.4" stroke-linecap="round"/>`

  out += `<g class="bd">${bird(0, 270, 1)}${bird(40, 292, 0.8)}${bird(86, 262, 0.9)}${bird(120, 288, 0.7)}${bird(160, 270, 0.8)}</g>`

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs><style>${CSS}</style>${out}</svg>`
}
