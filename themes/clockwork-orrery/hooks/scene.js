// Vector art on a 1600x900 canvas.
// Pure SVG + CSS animation: no script, nothing loaded.

const W = 1600
const H = 900
const K = 0.32 // how far the orrery is tilted: orbits are drawn this much as tall as they are wide

const P = {
  wall: [[0, '#090e1c'], [0.62, '#131a2a'], [1, '#221e26']],
  brass: '#cf9b45', brassHi: '#f6d484', brassDark: '#8c5f25', brassShadow: '#46300f',
  wood: ['#53321c', '#2b170b'], woodLine: '#1d1008', woodHi: '#79502b',
  sky: [[0, '#040918'], [0.6, '#10204a'], [1, '#243a72']],
  moon: '#f7f1d9', cloud: '#34467c',
  lamp: '#ffb860', shade: '#1f6048', shadeHi: '#4fa886',
  planets: [
    { R: 135, r: 6, c: '#c8b498', d: 22, phi: 35 },
    { R: 190, r: 10, c: '#4f8ad0', d: 36, phi: 250, earth: true },
    { R: 245, r: 8, c: '#d0592f', d: 58, phi: 20 },
    { R: 300, r: 15, c: '#dcb184', d: 96, phi: 150, bands: true },
    { R: 350, r: 11, c: '#ead296', d: 150, phi: 305, ring: true },
  ],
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

// A vertical gradient from a list of [offset, color, opacity?] stops.
function vgrad(id, stops, dir = 'v') {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="${dir === 'h' ? 1 : 0}" y2="${dir === 'h' ? 0 : 1}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`
}

function rgrad(id, color, inner = 0.7) {
  return `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${inner}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`
}

const r1 = n => Math.round(n * 10) / 10

// One gear as a path: tooth tips at pitch + m, roots at pitch - 1.25 m, with a phase so neighbours mesh.
function gearOutline(cx, cy, pitch, teeth, phase) {
  const m = (2 * pitch) / teeth
  const outer = pitch + m
  const root = pitch - 1.25 * m
  const step = (Math.PI * 2) / teeth
  let d = ''

  for (let i = 0; i < teeth; i++) {
    const a = phase + i * step

    for (const [rad, off] of [[root, -0.29], [outer, -0.15], [outer, 0.15], [root, 0.29]]) {
      const t = a + off * step

      d += `${d === '' ? 'M' : 'L'}${r1(cx + rad * Math.cos(t))} ${r1(cy + rad * Math.sin(t))}`
    }
  }

  return d + 'Z'
}

// A train of gears, each placed against its parent at an angle, with teeth phased so they mesh.
// Neighbours turn the opposite way and a gear with fewer teeth turns proportionally faster.
function gearTrain() {
  const unit = 5.5
  const specs = [
    { teeth: 18, at: [150, 120] },
    { teeth: 12, from: 0, angle: 15 },
    { teeth: 24, from: 1, angle: 65 },
    { teeth: 8, from: 2, angle: 0 },
  ]
  const built = []

  for (const [i, s] of specs.entries()) {
    const pitch = s.teeth * unit
    const step = (Math.PI * 2) / s.teeth
    let cx
    let cy
    let phase

    if (i === 0) {
      ;[cx, cy] = s.at
      phase = (s.angle ?? 15) * (Math.PI / 180)
    } else {
      const p = built[s.from]
      const a = (s.angle * Math.PI) / 180
      const u = ((((a - p.phase) / p.step) % 1) + 1) % 1

      cx = p.cx + (p.pitch + pitch) * Math.cos(a)
      cy = p.cy + (p.pitch + pitch) * Math.sin(a)
      phase = a + Math.PI - (0.5 - u) * step
    }
    built.push({ cx, cy, pitch, step, phase, teeth: s.teeth })
  }

  return built
    .map((g, i) => {
      const hole = g.pitch * 0.68
      const hub = g.pitch * 0.2
      const m = (2 * g.pitch) / g.teeth
      let spokes = ''

      for (let k = 0; k < 5; k++) {
        const a = g.phase + (k * Math.PI * 2) / 5

        spokes += `M${r1(g.cx + hub * Math.cos(a))} ${r1(g.cy + hub * Math.sin(a))}L${r1(g.cx + hole * Math.cos(a))} ${r1(g.cy + hole * Math.sin(a))}`
      }
      const ring = `M${r1(g.cx + hole)} ${r1(g.cy)}A${r1(hole)} ${r1(hole)} 0 1 0 ${r1(g.cx - hole)} ${r1(g.cy)}A${r1(hole)} ${r1(hole)} 0 1 0 ${r1(g.cx + hole)} ${r1(g.cy)}Z`

      return `<g class="gear" style="--d:${r1(g.teeth * 1.8)}s;--dir:${i % 2 === 0 ? 'normal' : 'reverse'};transform-origin:${r1(g.cx)}px ${r1(g.cy)}px"><path d="${gearOutline(g.cx, g.cy, g.pitch, g.teeth, g.phase)}${ring}" fill="${P.brassDark}" fill-rule="evenodd"/><path d="${spokes}" stroke="${P.brassDark}" stroke-width="${r1(m * 1.1)}" stroke-linecap="round"/><circle cx="${r1(g.cx)}" cy="${r1(g.cy)}" r="${r1(hub)}" fill="${P.brass}"/><circle cx="${r1(g.cx)}" cy="${r1(g.cy)}" r="${r1(hub * 0.38)}" fill="${P.brassShadow}"/></g>`
    })
    .join('')
}

function windowView(r) {
  const arch = 'M880 414V196A125 125 0 0 1 1130 196V414Z'
  let stars = ''

  for (let i = 0; i < 16; i++) {
    const x = r1(896 + r() * 220)
    const y = r1(92 + r() * 290)

    if (Math.hypot(x - 1062, y - 165) < 62) continue
    stars += `<circle class="${i % 2 === 0 ? 'tw' : ''}" style="--d:${r1(2.5 + r() * 3.5)}s;--l:${r1(-r() * 4)}s" cx="${x}" cy="${y}" r="${r1(0.9 + r() * 1.3)}" fill="#f4f0ff"/>`
  }

  return (
    `<clipPath id="win"><path d="${arch}"/></clipPath><g clip-path="url(#win)">` +
    `<rect x="870" y="60" width="270" height="360" fill="url(#sky)"/>` +
    stars +
    `<circle cx="1062" cy="165" r="120" fill="url(#moonglow)"/><circle cx="1062" cy="165" r="34" fill="${P.moon}"/><g fill="#d9d2b6" opacity=".6"><circle cx="1052" cy="156" r="7"/><circle cx="1074" cy="176" r="5"/><circle cx="1068" cy="149" r="3.5"/></g>` +
    `<g class="cloud"><g fill="${P.cloud}" opacity=".75"><ellipse cx="1000" cy="300" rx="52" ry="12"/><ellipse cx="1030" cy="291" rx="34" ry="12"/><ellipse cx="972" cy="293" rx="26" ry="9"/></g></g>` +
    `<path d="M870 414V362Q935 330 1000 352T1140 340V414Z" fill="#0a1124"/><rect x="1038" y="372" width="5" height="6" fill="#ffd070"/><rect x="1072" y="366" width="5" height="6" fill="#ffd070" opacity=".7"/>` +
    `</g>` +
    `<path d="${arch}" fill="none" stroke="#3a2314" stroke-width="16"/><path d="${arch}" fill="none" stroke="${P.brassDark}" stroke-width="2.5"/>` +
    `<path d="M1005 70V414M880 250H1130" stroke="#3a2314" stroke-width="8"/>` +
    `<rect x="864" y="414" width="282" height="18" rx="3" fill="${P.woodHi}"/><rect x="864" y="428" width="282" height="5" fill="${P.woodLine}"/>`
  )
}

function pendulumClock() {
  let ticks = ''

  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6

    ticks += `M${r1(120 + 36 * Math.sin(a))} ${r1(400 - 36 * Math.cos(a))}L${r1(120 + 42 * Math.sin(a))} ${r1(400 - 42 * Math.cos(a))}`
  }
  const hand = (len, width, turn, secs) => `<g transform="rotate(${turn} 120 400)"><g class="hand" style="--d:${secs}s;transform-origin:120px 400px"><path d="M120 408V${400 - len}" stroke="#2a1b0e" stroke-width="${width}" stroke-linecap="round"/></g></g>`

  return (
    `<path d="M48 780V382Q48 326 120 326Q192 326 192 382V780Z" fill="url(#caseh)" stroke="${P.brassShadow}" stroke-width="3"/>` +
    `<path d="M62 770V384Q62 340 120 340Q178 340 178 384V770Z" fill="none" stroke="${P.brassDark}" stroke-width="2" opacity=".6"/>` +
    `<circle cx="120" cy="400" r="50" fill="${P.brass}"/><circle cx="120" cy="400" r="45" fill="#ece0bd"/><path d="${ticks}" stroke="#2a1b0e" stroke-width="2.2"/>` +
    hand(26, 4.2, 304, 43200) +
    hand(36, 3, 49, 3600) +
    `<g transform="rotate(200 120 400)"><g class="hand" style="--d:60s;transform-origin:120px 400px"><path d="M120 412V366" stroke="#8c2a22" stroke-width="1.6"/></g></g><circle cx="120" cy="400" r="4" fill="${P.brassShadow}"/>` +
    `<rect x="78" y="470" width="84" height="278" rx="12" fill="#150e07" stroke="${P.brass}" stroke-width="4"/>` +
    `<g class="swing" style="transform-origin:120px 482px"><path d="M120 482V690" stroke="${P.brassDark}" stroke-width="3"/><circle cx="120" cy="706" r="21" fill="${P.brass}"/><circle cx="113" cy="699" r="7" fill="${P.brassHi}" opacity=".7"/></g>`
  )
}

function bookcase(r) {
  const tones = ['#5a2b2b', '#2c4a5c', '#4b5a2d', '#6b4b2a', '#3a2d5c', '#5c4a3a', '#2d5a4e']
  let books = ''

  for (const shelf of [590, 680, 770]) {
    let x = 1334

    while (x < 1596) {
      const w = r1(10 + r() * 14)
      const h = r1(50 + r() * 26)

      books += `<rect x="${r1(x)}" y="${r1(shelf - h)}" width="${w}" height="${h}" fill="${tones[Math.floor(r() * tones.length)]}"/><rect x="${r1(x + 2)}" y="${r1(shelf - h + 8)}" width="${r1(w - 4)}" height="3" fill="#d8c08a" opacity=".5"/>`
      x += w + 1
    }
  }

  return `<rect x="1322" y="496" width="290" height="290" fill="#150f0b"/><g opacity=".82">${books}</g><path d="M1322 590H1612M1322 680H1612M1322 770H1612" stroke="${P.woodHi}" stroke-width="10"/><path d="M1322 496V786" stroke="${P.woodHi}" stroke-width="12"/>`
}

function planet(p) {
  const ry = p.r
  let body = `<ellipse rx="${p.r}" ry="${ry}" fill="${p.c}" vector-effect="non-scaling-stroke"/>`

  if (p.earth) body += `<ellipse cx="${-p.r * 0.25}" cy="${-ry * 0.1}" rx="${r1(p.r * 0.45)}" ry="${r1(ry * 0.32)}" fill="#4f9a5c"/>`
  if (p.bands) body += `<ellipse cy="${-ry * 0.28}" rx="${r1(p.r * 0.95)}" ry="${r1(ry * 0.13)}" fill="#a97c52" opacity=".7"/><ellipse cy="${ry * 0.2}" rx="${r1(p.r * 0.97)}" ry="${r1(ry * 0.1)}" fill="#a97c52" opacity=".7"/>`
  body += `<ellipse rx="${p.r}" ry="${ry}" fill="url(#ball)"/>`
  if (p.ring) body += `<ellipse rx="${r1(p.r * 2.1)}" ry="${r1(p.r * 0.5)}" fill="none" stroke="#e8cf94" stroke-width="3" vector-effect="non-scaling-stroke"/>`

  const lag = deg => -((((deg % 360) + 360) % 360) / 360) * p.d
  const half = r1(p.d / 2)
  const arm = `<g class="sx" style="--R:${p.R};--h:${half}s;--l:${r1(lag(p.phi))}s"><g class="sy" style="--R:${r1(p.R * K)};--h:${half}s;--l:${r1(lag(p.phi - 90))}s"><path d="M0 0L1 1" stroke="${P.brass}" stroke-width="2.4" vector-effect="non-scaling-stroke"/></g></g>`
  const ball = `<g class="px" style="--R:${p.R}px;--h:${half}s;--l:${r1(lag(p.phi))}s"><g class="py" style="--R:${r1(p.R * K)}px;--h:${half}s;--l:${r1(lag(p.phi - 90))}s">${body}</g></g>`

  return { arm, ball }
}

function orrery(cx, cy) {
  const base = 770
  const bodies = P.planets.map(planet)
  let rings = ''
  let studs = ''

  for (const p of P.planets) {
    rings += `<ellipse cx="${cx}" cy="${cy}" rx="${p.R}" ry="${r1(p.R * K)}" fill="none" stroke="${P.brassDark}" stroke-width="2" opacity=".75"/>`
  }
  for (let i = 0; i < 36; i++) {
    const a = (i * Math.PI) / 18

    studs += `<circle cx="${r1(cx + 392 * Math.cos(a))}" cy="${r1(cy + 392 * K * Math.sin(a))}" r="${i % 3 === 0 ? 3 : 1.8}" fill="${P.brassHi}" opacity=".8"/>`
  }

  return (
    `<ellipse cx="${cx}" cy="${base + 8}" rx="270" ry="40" fill="#000" opacity=".4"/>` +
    `<ellipse cx="${cx}" cy="${base}" rx="262" ry="38" fill="${P.brassDark}"/><ellipse cx="${cx}" cy="${base - 4}" rx="262" ry="36" fill="${P.brass}"/><ellipse cx="${cx}" cy="${base - 6}" rx="236" ry="30" fill="none" stroke="${P.brassShadow}" stroke-width="2.5"/><ellipse cx="${cx}" cy="${base - 8}" rx="200" ry="22" fill="${P.brassDark}" opacity=".45"/>` +
    `<path d="M${cx - 235} ${base - 12}C${cx - 230} ${cy + 80} ${cx - 120} ${cy + 20} ${cx - 14} ${cy + 6}M${cx + 235} ${base - 12}C${cx + 230} ${cy + 80} ${cx + 120} ${cy + 20} ${cx + 14} ${cy + 6}" stroke="${P.brass}" stroke-width="8" fill="none" stroke-linecap="round"/>` +
    `<rect x="${cx - 10}" y="${cy}" width="20" height="${base - cy - 6}" fill="url(#pillar)"/>` +
    `<ellipse cx="${cx}" cy="${cy}" rx="392" ry="${r1(392 * K)}" fill="none" stroke="${P.brass}" stroke-width="6"/><ellipse cx="${cx}" cy="${cy}" rx="380" ry="${r1(380 * K)}" fill="none" stroke="${P.brassShadow}" stroke-width="2"/>` +
    studs +
    rings +
    `<g transform="translate(${cx} ${cy})">${bodies.map(b => b.arm).join('')}${bodies.map(b => b.ball).join('')}</g>` +
    `<g class="breathe"><circle cx="${cx}" cy="${cy}" r="96" fill="url(#sunglow)"/></g><circle cx="${cx}" cy="${cy}" r="33" fill="#ffd36a"/><circle cx="${cx}" cy="${cy}" r="33" fill="url(#ball)"/><path d="M${cx - 33} ${cy}H${cx + 33}" stroke="${P.brass}" stroke-width="3"/><ellipse cx="${cx}" cy="${cy}" rx="33" ry="9" fill="none" stroke="${P.brass}" stroke-width="3"/>`
  )
}

function lamp(x) {
  return (
    `<g class="lamp"><path d="M${x - 40} 640L${x - 130} 778H${x + 130}L${x + 40} 640Z" fill="url(#cone)"/><circle cx="${x}" cy="690" r="230" fill="url(#lampglow)"/></g>` +
    `<ellipse cx="${x}" cy="780" rx="42" ry="9" fill="${P.brassDark}"/><rect x="${x - 4}" y="672" width="8" height="106" fill="${P.brass}"/><path d="M${x - 14} 780H${x + 14}L${x + 8} 764H${x - 8}Z" fill="${P.brass}"/>` +
    `<path d="M${x - 62} 668Q${x} 618 ${x + 62} 668Z" fill="${P.shade}"/><path d="M${x - 62} 668Q${x - 20} 636 ${x - 6} 626Q${x - 34} 640 ${x - 44} 668Z" fill="${P.shadeHi}" opacity=".6"/><rect x="${x - 62}" y="666" width="124" height="5" rx="2" fill="${P.brass}"/>` +
    `<ellipse cx="${x}" cy="674" rx="30" ry="6" fill="#ffe2a0" opacity=".9"/>`
  )
}

export function buildScene() {
  const r = rng(53)

  const defs =
    vgrad('wall', P.wall) +
    vgrad('desk', [[0, P.wood[0]], [1, P.wood[1]]]) +
    vgrad('sky', P.sky) +
    vgrad('caseh', [[0, '#3f2413'], [0.5, '#64401f'], [1, '#3a2212']], 'h') +
    vgrad('pillar', [[0, P.brassDark], [0.45, P.brassHi], [1, P.brassDark]], 'h') +
    vgrad('cone', [[0, P.lamp, 0.34], [1, P.lamp, 0]]) +
    rgrad('sunglow', '#ffc660', 0.85) +
    rgrad('lampglow', P.lamp, 0.34) +
    rgrad('moonglow', '#cdd9ff', 0.45) +
    `<radialGradient id="ball" cx="0.35" cy="0.3" r="0.78"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient>` +
    `<pattern id="stripe" width="64" height="64" patternUnits="userSpaceOnUse"><rect width="30" height="64" fill="#fff" opacity=".022"/></pattern>`

  const classes = ['sx', 'sy', 'px', 'py', 'gear', 'swing', 'hand', 'lamp', 'mote', 'tw', 'breathe', 'cloud']
  const css = `
.sx{animation:sx var(--h) cubic-bezier(.37,0,.63,1) var(--l) infinite alternate}
.sy{animation:sy var(--h) cubic-bezier(.37,0,.63,1) var(--l) infinite alternate}
.px{animation:px var(--h) cubic-bezier(.37,0,.63,1) var(--l) infinite alternate}
.py{animation:py var(--h) cubic-bezier(.37,0,.63,1) var(--l) infinite alternate}
.gear{animation:orb var(--d,30s) linear infinite;animation-direction:var(--dir,normal)}
.swing{animation:swing 1s ease-in-out infinite alternate}
.hand{animation:orb var(--d,60s) linear infinite}
.lamp{animation:lamp 3.4s ease-in-out infinite alternate}
.mote{animation:mote var(--d,14s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.tw{animation:tw var(--d,4s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.breathe{animation:breathe 5s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}
.cloud{animation:cloud 46s ease-in-out infinite alternate}
@keyframes orb{from{transform:rotate(0)}to{transform:rotate(360deg)}}
@keyframes sx{from{transform:scaleX(var(--R))}to{transform:scaleX(calc(var(--R) * -1))}}
@keyframes sy{from{transform:scaleY(var(--R))}to{transform:scaleY(calc(var(--R) * -1))}}
@keyframes px{from{transform:translateX(var(--R))}to{transform:translateX(calc(var(--R) * -1))}}
@keyframes py{from{transform:translateY(var(--R))}to{transform:translateY(calc(var(--R) * -1))}}
@keyframes swing{from{transform:rotate(-8deg)}to{transform:rotate(8deg)}}
@keyframes lamp{from{opacity:.8}to{opacity:1}}
@keyframes mote{from{transform:translate(0,0)}to{transform:translate(34px,-56px)}}
@keyframes tw{from{opacity:.3}to{opacity:1}}
@keyframes breathe{from{transform:scale(.94)}to{transform:scale(1.07)}}
@keyframes cloud{from{transform:translateX(-46px)}to{transform:translateX(64px)}}
@media (prefers-reduced-motion:reduce){${classes.map(c => '.' + c).join(',')}{animation:none}}
`

  let motes = ''

  for (let i = 0; i < 26; i++) {
    motes += `<g class="mote" style="--d:${r1(9 + r() * 12)}s;--l:${r1(-r() * 14)}s"><circle cx="${r1(1020 + r() * 270)}" cy="${r1(540 + r() * 230)}" r="${r1(1.2 + r() * 1.8)}" fill="#ffe3ac" opacity=".75"/></g>`
  }

  let planks = ''

  for (const y of [804, 836, 868]) planks += `M0 ${y}H${W}`

  const body =
    `<rect width="${W}" height="${H}" fill="url(#wall)"/><rect width="${W}" height="${H}" fill="url(#stripe)"/>` +
    `<g opacity=".5">${gearTrain()}</g>` +
    windowView(r) +
    pendulumClock() +
    bookcase(r) +
    `<rect y="778" width="${W}" height="${H - 778}" fill="url(#desk)"/><path d="${planks}" stroke="${P.woodLine}" stroke-width="2" opacity=".7"/><rect y="776" width="${W}" height="5" fill="${P.woodHi}"/>` +
    orrery(560, 636) +
    lamp(1150) +
    motes

  return svg(defs, css, body)
}
