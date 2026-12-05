// Umbrella Crossing: an original view looking straight down on a rainy
// crosswalk at night. People walk both ways under round umbrellas, rain rings
// spread on the wet asphalt, and neon from the shopfronts stains the pavement.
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

const COLORS = [['#e8443a', '#f5a39c'], ['#f2b632', '#fbe08a'], ['#2f9fd8', '#9fd6f2'], ['#3fb58a', '#a2e0c8'], ['#a85ad8', '#d9b2f0'], ['#e8e8ee', '#b8bcc8']]

// An umbrella seen from above: eight alternating wedges, a ferrule dot.
function umbrella(r, [a, b]) {
  let out = ''

  for (let i = 0; i < 8; i++) {
    const a0 = (i / 8) * 6.2832
    const a1 = ((i + 1) / 8) * 6.2832

    out += `<path d="M0 0L${(r * Math.cos(a0)).toFixed(1)} ${(r * Math.sin(a0)).toFixed(1)}A${r} ${r} 0 0 1 ${(r * Math.cos(a1)).toFixed(1)} ${(r * Math.sin(a1)).toFixed(1)}Z" fill="${i % 2 ? a : b}"/>`
  }

  return out + `<circle r="${(r * 0.08).toFixed(1)}" fill="#1a1a22"/>`
}

const CSS = `
.rg{animation:ring 3s ease-out infinite;transform-box:fill-box;transform-origin:center}
.neon{animation:neon 5s ease-in-out infinite alternate}
@keyframes ring{0%{opacity:0;transform:scale(.2)}15%{opacity:.8}100%{opacity:0;transform:scale(1)}}
@keyframes neon{from{opacity:.65}to{opacity:1}}
@keyframes walk{from{transform:translateX(var(--a))}to{transform:translateX(var(--b))}}
@media (prefers-reduced-motion:reduce){.rg,.neon,.um{animation:none}.rg{opacity:0}}
`

export function buildScene() {
  const rand = rng(33)
  const defs =
    '<linearGradient id="pk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4fa0" stop-opacity=".5"/><stop offset="1" stop-color="#ff4fa0" stop-opacity="0"/></linearGradient>' +
    '<linearGradient id="cy" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3fd8ff" stop-opacity=".5"/><stop offset="1" stop-color="#3fd8ff" stop-opacity="0"/></linearGradient>' +
    '<filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>'

  let out = `<rect width="${W}" height="${H}" fill="#14161c"/>`

  // Sidewalks at the top and bottom, with paving joints.
  out += '<rect y="0" width="1600" height="150" fill="#262a33"/><rect y="750" width="1600" height="150" fill="#262a33"/>'
  for (let x = 0; x < W; x += 100) {
    out += `<path d="M${x} 0V150M${x} 750V900" stroke="#1b1e25" stroke-width="3"/>`
  }
  out += '<path d="M0 50H1600M0 100H1600M0 800H1600M0 850H1600" stroke="#1b1e25" stroke-width="3"/>'
  out += '<rect y="146" width="1600" height="8" fill="#3a3f4b"/><rect y="746" width="1600" height="8" fill="#3a3f4b"/>'

  // The crosswalk stripes, running across the road.
  for (let x = 130; x < W; x += 150) {
    out += `<rect x="${x}" y="170" width="84" height="560" fill="#d8d8dc" fill-opacity=".82"/>`
  }

  // Neon spill from the shopfronts.
  out += '<g class="neon"><rect y="0" width="1600" height="230" fill="url(#pk)"/></g><g class="neon" style="animation-delay:-2.4s"><rect y="670" width="1600" height="230" fill="url(#cy)"/></g>'

  // Rain rings spreading on the road.
  for (let i = 0; i < 26; i++) {
    const x = Math.round(rand() * W)
    const y = 160 + Math.round(rand() * 580)
    const r = 26 + Math.round(rand() * 22)

    out += `<g class="rg" style="animation-delay:${(-rand() * 3).toFixed(1)}s;animation-duration:${(2.2 + rand() * 2).toFixed(1)}s"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.55}" fill="none" stroke="#9fb4d0" stroke-width="2.4"/><ellipse cx="${x}" cy="${y}" rx="${r * 0.55}" ry="${r * 0.3}" fill="none" stroke="#9fb4d0" stroke-width="1.8"/></g>`
  }

  // People under umbrellas, walking both ways in lanes.
  const lanes = [230, 330, 430, 530, 620, 690]

  lanes.forEach((y, i) => {
    const dir = i % 2 ? -1 : 1
    const n = 2
    const dur = 26 + (i % 3) * 9

    for (let k = 0; k < n; k++) {
      const r = 38 + Math.round(rand() * 14)
      const col = COLORS[Math.floor(rand() * COLORS.length)]
      const start = dir > 0 ? -150 : 1750
      const end = dir > 0 ? 1750 : -150

      out += `<g class="um" style="--a:${start}px;--b:${end}px;animation:walk ${dur}s linear infinite;animation-delay:${(-(k * dur) / n - rand() * 5).toFixed(1)}s"><g transform="translate(0 ${y})"><ellipse cx="6" cy="9" rx="${r}" ry="${r}" fill="#000" fill-opacity=".38" filter="url(#sh)"/>${umbrella(r, col)}</g></g>`
    }
  })

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs><style>${CSS}</style>${out}</svg>`
}
