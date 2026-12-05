// Peak Monastery: an original night in the high mountains. Layered snow peaks
// under stars and a crescent moon, a monastery of red walls and golden roofs on
// a cliff with flickering windows, prayer flags waving on a line, and mist.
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

// A mountain as a jagged polygon from a baseline, with a snow cap above a line.
function peak(cx, base, w, h, fill, snow, seed) {
  const r = rng(seed)
  const pts = [[cx - w / 2, base]]
  const steps = 7

  for (let i = 1; i < steps; i++) {
    const t = i / steps
    const tri = 1 - Math.abs(t - 0.5) * 2

    pts.push([cx - w / 2 + w * t, base - h * Math.pow(tri, 1.05) - (i % 2 ? r() * h * 0.05 : -r() * h * 0.03)])
  }
  pts.push([cx + w / 2, base])

  let out = `<polygon points="${pts.map(p => p.map(Math.round).join(',')).join(' ')}" fill="${fill}"/>`

  if (snow) {
    const cap = pts.filter(p => p[1] < base - h * 0.62)

    if (cap.length > 2) {
      out += `<polygon points="${cap.map(p => p.map(Math.round).join(',')).join(' ')}" fill="${snow}"/>`
    }
  }

  return out
}

const CSS = `
.tw{animation:tw 4s ease-in-out infinite alternate}
.wn{animation:wn 3.2s ease-in-out infinite alternate}
.wn2{animation:wn 4.6s ease-in-out infinite alternate-reverse}
.fl{transform-origin:0 0;animation:wave 2.6s ease-in-out infinite alternate}
.ms1{animation:mist 70s linear infinite alternate}
.ms2{animation:mist 100s linear infinite alternate-reverse}
@keyframes tw{from{opacity:.25}to{opacity:1}}
@keyframes wn{from{opacity:.65}to{opacity:1}}
@keyframes wave{from{transform:skewY(-6deg)}to{transform:skewY(7deg)}}
@keyframes mist{from{transform:translateX(-120px)}to{transform:translateX(120px)}}
@media (prefers-reduced-motion:reduce){.tw,.wn,.wn2,.fl,.ms1,.ms2{animation:none}}
`

export function buildScene() {
  const rand = rng(46)
  const defs =
    '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090d2b"/><stop offset=".6" stop-color="#1f2554"/><stop offset="1" stop-color="#4a4478"/></linearGradient>' +
    '<mask id="cm"><rect width="1600" height="900" fill="#fff"/><circle cx="324" cy="156" r="42" fill="#000"/></mask>' +
    '<filter id="mb" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="24"/></filter>' +
    '<radialGradient id="lg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd27a" stop-opacity=".7"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>'

  let out = `<rect width="${W}" height="${H}" fill="url(#sky)"/>`

  for (let i = 0; i < 70; i++) {
    const x = Math.round(rand() * W)
    const y = Math.round(rand() * 420)

    out += `<circle class="${i % 3 === 0 ? 'tw' : ''}" cx="${x}" cy="${y}" r="${rand() < 0.15 ? 2.2 : 1.3}" fill="#e6ecff" fill-opacity="${(0.5 + rand() * 0.5).toFixed(2)}" style="animation-delay:${(-rand() * 4).toFixed(1)}s"/>`
  }

  // A crescent moon.
  out += '<circle cx="300" cy="170" r="46" fill="#f4ecd8" mask="url(#cm)"/>'

  // Peaks, far to near.
  out += peak(380, 640, 760, 330, '#3d4577', '#d7def4', 5)
  out += peak(1050, 640, 900, 400, '#343c6c', '#cfd7f0', 9)
  out += peak(1420, 660, 620, 300, '#2c3460', '#c4cdea', 12)
  out += '<g class="ms1" filter="url(#mb)"><ellipse cx="600" cy="610" rx="640" ry="40" fill="#8a90c0" fill-opacity=".35"/></g>'
  out += peak(200, 740, 820, 260, '#222849', null, 17)
  out += peak(800, 760, 900, 240, '#1b2040', null, 21)

  // The monastery on a cliff at the right.
  out += '<path d="M1120 900 L1180 640 L1300 600 L1460 580 L1600 600 V900Z" fill="#141834"/>'
  const bx = 1230
  const by = 600
  // lower hall
  out += `<rect x="${bx}" y="${by - 70}" width="280" height="70" fill="#8a3a2e"/>`
  out += `<rect x="${bx + 40}" y="${by - 150}" width="200" height="82" fill="#a3432f"/>`
  out += `<rect x="${bx + 80}" y="${by - 220}" width="120" height="74" fill="#b24a34"/>`
  // gold roofs, curved upturned eaves
  const roof = (x, y, w, h) => `<path d="M${x - 14} ${y + 6} Q${x + 10} ${y - 4} ${x + w * 0.18} ${y - h * 0.4} L${x + w / 2} ${y - h} L${x + w * 0.82} ${y - h * 0.4} Q${x + w - 10} ${y - 4} ${x + w + 14} ${y + 6}Z" fill="#d9a53a"/><path d="M${x - 14} ${y + 6}H${x + w + 14}" stroke="#7a4a1c" stroke-width="5"/>`

  out += roof(bx, by - 70, 280, 40) + roof(bx + 40, by - 150, 200, 44) + roof(bx + 80, by - 220, 120, 50)
  out += `<rect x="${bx + 134}" y="${by - 292}" width="12" height="30" fill="#d9a53a"/><polygon points="${bx + 126},${by - 262} ${bx + 140},${by - 286} ${bx + 154},${by - 262}" fill="#f2c85a"/>`

  // windows, lit and flickering
  const wins = [[bx + 20, by - 50], [bx + 70, by - 50], [bx + 120, by - 50], [bx + 170, by - 50], [bx + 226, by - 50], [bx + 64, by - 130], [bx + 120, by - 130], [bx + 176, by - 130], [bx + 120, by - 202]]

  wins.forEach(([x, y], i) => {
    out += `<g class="${i % 2 ? 'wn' : 'wn2'}" style="animation-delay:${(-i * 0.7).toFixed(1)}s"><ellipse cx="${x + 7}" cy="${y + 10}" rx="26" ry="26" fill="url(#lg)"/><rect x="${x}" y="${y}" width="14" height="20" rx="3" fill="#ffd27a"/></g>`
  })

  // steps up the cliff
  for (let i = 0; i < 9; i++) {
    out += `<rect x="${1180 - i * 14}" y="${650 + i * 24}" width="${70 + i * 8}" height="6" fill="#2a2f58"/>`
  }

  // Prayer flags on a line, waving.
  out += '<path d="M1010 452 Q1150 480 1230 372" fill="none" stroke="#c8c0a8" stroke-width="2.4"/>'
  const colors = ['#4a8fe0', '#f4f0e8', '#e04a3a', '#4fb36a', '#f2c230']

  for (let i = 0; i < 12; i++) {
    const t = (i + 1) / 13
    const x = 1010 + 220 * t
    const y = 452 + (-80 * t) + 28 * Math.sin(Math.PI * t) * 1.2

    out += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><rect class="fl" x="0" y="2" width="16" height="22" fill="${colors[i % 5]}" fill-opacity=".92" style="animation-delay:${(-i * 0.3).toFixed(1)}s"/></g>`
  }

  out += '<g class="ms2" filter="url(#mb)"><ellipse cx="900" cy="760" rx="760" ry="50" fill="#9aa0d0" fill-opacity=".22"/></g>'

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs><style>${CSS}</style>${out}</svg>`
}
