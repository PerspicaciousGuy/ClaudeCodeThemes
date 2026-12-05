// Vector art on a 1600x900 canvas.
// Pure SVG + CSS animation: no script, nothing loaded.

const W = 1600
const H = 900
const T = 100 // one tile, and the width of one wave

const P = {
  glaze: '#f6f8fc', joint: '#cdd9ec', mark: '#bccbe6',
  deep: '#1f4fa3', mid: '#5b86cc', pale: '#a9c1e8', mist: '#dbe6f5',
}

function svg(defs, css, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs><style>${css}</style>${body}</svg>`
}

const r1 = n => Math.round(n * 10) / 10

// One row of waves: scalloped arcs a tile wide, drawn past both edges so sliding it by one tile looks the same.
function waveRow(y, fill, cls, dir) {
  let d = `M${-2 * T} ${y}`

  for (let i = 0; i < W / T + 4; i++) d += `a${T / 2} ${T / 2} 0 0 1 ${T} 0`

  return `<g class="${cls}" style="--dir:${dir}"><path d="${d}V${H + 80}H${-2 * T}Z" fill="${fill}" stroke="${P.glaze}" stroke-width="4"/><path d="${d.replace(/a/g, 'a')}" fill="none" stroke="${P.deep}" stroke-width="2" opacity=".5" transform="translate(0 -8)"/></g>`
}

function sun(cx, cy) {
  let rays = ''

  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * 360
    const long = i % 2 === 0

    rays += `<path transform="rotate(${a} ${cx} ${cy})" d="M${cx - 12} ${cy - 112}L${cx} ${cy - (long ? 198 : 160)}L${cx + 12} ${cy - 112}Z" fill="${long ? P.deep : P.mid}"/>`
  }

  return (
    `<g class="turn" style="transform-origin:${cx}px ${cy}px">${rays}</g>` +
    `<g class="breathe"><circle cx="${cx}" cy="${cy}" r="108" fill="${P.mist}" stroke="${P.deep}" stroke-width="5"/></g>` +
    `<circle cx="${cx}" cy="${cy}" r="84" fill="${P.pale}"/><circle cx="${cx}" cy="${cy}" r="62" fill="${P.deep}"/>` +
    `<circle cx="${cx - 20}" cy="${cy - 8}" r="7" fill="${P.glaze}"/><circle cx="${cx + 20}" cy="${cy - 8}" r="7" fill="${P.glaze}"/><path d="M${cx - 24} ${cy + 20}Q${cx} ${cy + 38} ${cx + 24} ${cy + 20}" fill="none" stroke="${P.glaze}" stroke-width="5" stroke-linecap="round"/>`
  )
}

function ship(cx, cy) {
  const sail = (x, y, w, h) =>
    `<path d="M${x} ${y}Q${x + w * 0.55} ${y + h * 0.1} ${x + w} ${y}V${y + h}Q${x + w * 0.5} ${y + h * 0.9} ${x} ${y + h}Z" fill="${P.glaze}" stroke="${P.deep}" stroke-width="4"/><path d="M${x + w / 2} ${y + 8}V${y + h - 8}M${x + 8} ${y + h / 2}H${x + w - 8}" stroke="${P.deep}" stroke-width="5" opacity=".75"/>`

  return (
    `<g transform="translate(${cx} ${cy})"><g class="bob">` +
    `<rect x="-4" y="-250" width="8" height="250" fill="${P.deep}"/><rect x="-150" y="-142" width="8" height="142" fill="${P.deep}"/><rect x="140" y="-172" width="8" height="172" fill="${P.deep}"/>` +
    sail(-96, -240, 192, 86) + sail(-110, -146, 220, 100) + sail(-190, -128, 116, 70) + sail(120, -158, 110, 72) +
    `<path d="M4 -250L52 -236L4 -222Z" fill="${P.deep}"/><path d="M144 -172L184 -160L144 -148Z" fill="${P.mid}"/>` +
    `<path d="M-230 -22H230L196 52Q120 76 0 76T-196 52Z" fill="${P.deep}"/>` +
    `<path d="M-224 -8H224" stroke="${P.glaze}" stroke-width="6"/><path d="M-212 22H212" stroke="${P.pale}" stroke-width="6"/>` +
    `<g fill="${P.glaze}"><circle cx="-130" cy="38" r="9"/><circle cx="-62" cy="42" r="9"/><circle cx="6" cy="44" r="9"/><circle cx="74" cy="42" r="9"/><circle cx="142" cy="38" r="9"/></g>` +
    `<path d="M-230 -22L-262 -48L-238 -22Z M230 -22L250 -62L246 -22Z" fill="${P.deep}"/>` +
    `</g></g>`
  )
}

function gull(dx, dy, l) {
  return `<g transform="translate(${dx} ${dy})"><g class="flap" style="--l:${l}s"><path d="M-18 0Q-9 -12 0 0Q9 -12 18 0" fill="none" stroke="${P.deep}" stroke-width="4" stroke-linecap="round"/></g></g>`
}

function frame() {
  let corners = ''

  for (const [x, y] of [[60, 60], [W - 60, 60], [60, H - 60], [W - 60, H - 60]]) {
    corners += `<circle cx="${x}" cy="${y}" r="22" fill="${P.glaze}" stroke="${P.deep}" stroke-width="5"/><circle cx="${x}" cy="${y}" r="9" fill="${P.deep}"/>`
  }

  return (
    `<rect x="26" y="26" width="${W - 52}" height="${H - 52}" fill="none" stroke="${P.deep}" stroke-width="8"/>` +
    `<rect x="42" y="42" width="${W - 84}" height="${H - 84}" fill="none" stroke="${P.mid}" stroke-width="3"/>` +
    corners
  )
}

export function buildScene() {
  const defs =
    `<pattern id="tile" width="${T}" height="${T}" patternUnits="userSpaceOnUse"><rect width="${T}" height="${T}" fill="${P.glaze}" stroke="${P.joint}" stroke-width="3"/>` +
    `<g fill="none" stroke="${P.mark}" stroke-width="3"><circle cx="50" cy="38" r="9"/><circle cx="50" cy="62" r="9"/><circle cx="38" cy="50" r="9"/><circle cx="62" cy="50" r="9"/></g><path d="M0 0l9 0l-9 9ZM${T} 0l-9 0l9 9ZM0 ${T}l9 0l-9 -9ZM${T} ${T}l-9 0l9 -9Z" fill="${P.mark}"/></pattern>` +
    `<linearGradient id="glint" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`

  const classes = ['turn', 'breathe', 'bob', 'roll', 'rollr', 'pass', 'flap', 'glint']
  const css = `
.turn{animation:orb 140s linear infinite}
.breathe{animation:breathe 6s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}
.bob{animation:bob 4.4s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 100%}
.roll{animation:roll 7s linear infinite}
.rollr{animation:roll 9s linear infinite reverse}
.pass{animation:pass 40s linear infinite}
.flap{animation:flap .9s ease-in-out infinite alternate;animation-delay:var(--l,0s);transform-box:fill-box;transform-origin:center}
.glint{animation:glint 16s ease-in-out infinite}
@keyframes orb{from{transform:rotate(0)}to{transform:rotate(360deg)}}
@keyframes breathe{from{transform:scale(.97)}to{transform:scale(1.04)}}
@keyframes bob{from{transform:translateY(-4px) rotate(-1.4deg)}to{transform:translateY(5px) rotate(1.4deg)}}
@keyframes roll{from{transform:translateX(0)}to{transform:translateX(${T}px)}}
@keyframes pass{0%{transform:translate(-120px,0);opacity:0}8%{opacity:1}92%{opacity:1}100%{transform:translate(1760px,-20px);opacity:0}}
@keyframes flap{from{transform:scaleY(1)}to{transform:scaleY(-.5)}}
@keyframes glint{0%{transform:translateX(-700px)}40%,100%{transform:translateX(2400px)}}
@media (prefers-reduced-motion:reduce){${classes.map(c => '.' + c).join(',')}{animation:none}}
`

  const body =
    `<rect width="${W}" height="${H}" fill="url(#tile)"/>` +
    sun(330, 270) +
    `<g class="pass">${gull(0, 210, 0)}${gull(52, 238, -0.3)}${gull(-40, 250, -0.6)}</g>` +
    ship(900, 470) +
    waveRow(640, P.pale, 'roll', 1) +
    waveRow(700, P.mid, 'rollr', -1) +
    waveRow(762, P.deep, 'roll', 1) +
    waveRow(826, P.mid, 'rollr', -1) +
    `<g class="glint"><g transform="rotate(20)"><rect x="-200" y="-300" width="150" height="1800" fill="url(#glint)"/></g></g>` +
    frame()

  return svg(defs, css, body)
}
