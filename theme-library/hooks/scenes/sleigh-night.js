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

// One reindeer at full stretch, its legs swinging from the shoulder and hip.
function deer(x, y, i) {
  const leg = (lx, dir, delay) => `<g class="gallop${dir}" style="--l:${delay}s"><path d="M${lx} 8l${dir === 'a' ? 16 : -16} 26l${dir === 'a' ? 6 : -6} 14" fill="none" stroke="#1d130f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`

  return (
    `<g transform="translate(${x} ${y})"><g class="bob" style="--l:${r1(-i * 0.25)}s">` +
    leg(18, 'a', r1(-i * 0.1)) + leg(-22, 'b', r1(-i * 0.1)) +
    `<ellipse rx="36" ry="16" fill="#2a1b14"/><path d="M22 -6L42 -34L56 -30L36 4Z" fill="#2a1b14"/><ellipse cx="54" cy="-34" rx="16" ry="9" transform="rotate(18 54 -34)" fill="#2a1b14"/>` +
    `<path d="M48 -42q-6 -22 -22 -26M42 -56l-14 2M52 -43q4 -20 20 -24M62 -58l12 4" fill="none" stroke="#c8a878" stroke-width="3.5" stroke-linecap="round"/><path d="M-34 -6l-12 -8" stroke="#2a1b14" stroke-width="7" stroke-linecap="round"/>` +
    (i === 3 ? `<circle cx="69" cy="-28" r="13" fill="url(#nose)"/><circle cx="69" cy="-28" r="4.5" fill="#ff4a3a"/>` : '') +
    `</g></g>`
  )
}

function sleigh() {
  let team = ''

  for (let i = 0; i < 4; i++) team += deer(120 + i * 108, -i * 9, i)

  return (
    `<path d="M20 -6Q200 -30 470 -34" fill="none" stroke="#e8c26a" stroke-width="3"/>` + team +
    `<path d="M-86 26h112q30 0 26 -30" fill="none" stroke="#e8c26a" stroke-width="7" stroke-linecap="round"/><path d="M-70 26v-16M0 26v-16" stroke="#e8c26a" stroke-width="6"/>` +
    `<circle cx="-62" cy="-40" r="28" fill="#7a4a2a"/><path d="M-84 -20Q-90 14 -52 14H6Q34 10 30 -24Q14 -10 -10 -14Q-60 -6 -84 -20Z" fill="#c8323a"/>` +
    `<path d="M-30 -14q0 -36 18 -36q18 0 18 36z" fill="#d9404a"/><circle cx="-12" cy="-58" r="13" fill="#f0c0a0"/><path d="M-24 -54q12 26 24 0z" fill="#fff"/><path d="M-25 -64q14 -26 34 -4l-34 4z" fill="#d9404a"/><circle cx="12" cy="-68" r="5" fill="#fff"/>`
  )
}

export function buildScene() {
  const r = rng(1224)
  let stars = ''
  let back = ''
  let front = ''
  let trail = ''

  for (let i = 0; i < 260; i++) stars += `<circle${i % 4 ? '' : ` class="tw" style="--d:${r1(2 + r() * 4)}s;--l:${r1(-r() * 5)}s"`} cx="${r1(r() * W)}" cy="${r1(r() * 640)}" r="${r1(0.5 + r() * 1.4)}" fill="${r() < 0.2 ? '#ffe2b0' : '#e8eeff'}"/>`

  for (let x = -20; x < W; x = r1(x + 44 + r() * 50)) {
    const h = r1(30 + r() * 70)

    back += `<path d="M${x} ${r1(690 - h)}l${r1(h * 0.32)} ${r1(h + 20)}h${r1(-h * 0.64)}z" fill="#141c3a"/>`
  }

  for (let x = -40; x < W; ) {
    const w = r1(150 + r() * 110)
    const top = r1(690 + r() * 80)
    const peak = r1(top - 60 - r() * 40)
    const cx = r1(x + w * 0.72)

    front += `<rect x="${x}" y="${top}" width="${w}" height="${r1(H - top)}" fill="${r() < 0.5 ? '#171a34' : '#1f1c38'}"/>`
    front += `<rect x="${cx}" y="${peak}" width="30" height="${r1(top - peak)}" fill="#3a2430"/><rect x="${r1(cx - 4)}" y="${r1(peak - 8)}" width="38" height="11" rx="5" fill="#dfe8ff"/>` + smoke(r1(cx + 15), r1(peak - 16), '#8e9ac4')
    front += `<path d="M${r1(x - 14)} ${r1(top + 4)}L${r1(x + w / 2)} ${peak}L${r1(x + w + 14)} ${r1(top + 4)}Z" fill="#cfdaf8"/><path d="M${r1(x - 14)} ${r1(top + 4)}L${r1(x + w / 2)} ${r1(peak + 18)}L${r1(x + w + 14)} ${r1(top + 4)}Z" fill="#2a2546"/>`

    for (let wx = x + 22; wx < x + w - 40; wx += 56) {
      const on = r() < 0.7

      front += `<rect x="${r1(wx)}" y="${r1(top + 34)}" width="30" height="36" rx="3" fill="${on ? '#ffcb6a' : '#343a62'}"/><path d="M${r1(wx + 15)} ${r1(top + 34)}v36M${r1(wx)} ${r1(top + 52)}h30" stroke="#171a34" stroke-width="3"/>`
    }
    if (r() < 0.7) front += lights(r1(x - 10), r1(top + 8), r1(x + w + 10), r1(top + 8), 12, 10)
    x = r1(x + w + 24)
  }

  // Sparkle left behind the sleigh, fading in a wave.
  for (let i = 0; i < 40; i++) trail += `<circle class="tw" style="--d:${r1(0.5 + r())}s;--l:${r1(-r())}s" cx="${r1(-110 - i * 11 - r() * 14)}" cy="${r1(10 + i * 1.7 + (r() - 0.5) * 30)}" r="${r1(4.2 - i * 0.085)}" fill="${i % 2 ? '#ffe7a0' : '#fff'}"/>`

  const body =
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>` +
    `<g class="aurora"><ellipse cx="500" cy="180" rx="620" ry="120" fill="url(#green)"/><ellipse cx="1200" cy="380" rx="520" ry="130" fill="url(#violet)"/></g>` +
    stars +
    `<circle cx="1060" cy="260" r="330" fill="url(#moonglow)"/><circle cx="1060" cy="260" r="170" fill="#f6f2da"/><g fill="#e2dcc0"><circle cx="1000" cy="200" r="32"/><circle cx="1120" cy="300" r="46"/><circle cx="1010" cy="340" r="20"/><circle cx="1130" cy="190" r="15"/></g>` +
    back +
    `<path d="M0 700Q300 650 640 704T1180 690T1600 700V900H0Z" fill="#4a578c"/>` +
    front +
    `<g class="flight"><g transform="rotate(-7)">${trail}${sleigh()}</g></g>` +
    snow(r, 100, '#dfe8ff')

  return svg(
    lgrad('sky', [[0, '#050a1e'], [0.6, '#15204a'], [1, '#3a3a6e']]) + rgrad('moonglow', '#f6f2da', 0.35) + rgrad('green', '#38d0a0', 0.2) + rgrad('violet', '#8a5af0', 0.22) + rgrad('nose', '#ff5a3a', 0.9),
    `.flight{transform:translate(820px,330px);animation:flight 30s linear -10s infinite}
.bob{animation:bob .9s ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.gallopa{animation:gallopa .45s ease-in-out infinite alternate;animation-delay:var(--l,0s);transform-box:fill-box;transform-origin:0 0}
.gallopb{animation:gallopb .45s ease-in-out infinite alternate;animation-delay:var(--l,0s);transform-box:fill-box;transform-origin:100% 0}
.aurora{animation:aurora 30s ease-in-out infinite alternate}
@keyframes flight{from{transform:translate(-600px,520px)}to{transform:translate(2220px,60px)}}
@keyframes bob{from{transform:translateY(-6px)}to{transform:translateY(7px)}}
@keyframes gallopa{from{transform:rotate(-24deg)}to{transform:rotate(34deg)}}
@keyframes gallopb{from{transform:rotate(24deg)}to{transform:rotate(-34deg)}}
@keyframes aurora{from{transform:translateX(-60px)}to{transform:translateX(70px)}}`,
    ['flight', 'bob', 'gallopa', 'gallopb', 'aurora'],
    body,
  )
}
