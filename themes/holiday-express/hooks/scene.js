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

function wheel(x, y, rad) {
  return `<g transform="translate(${x} ${y})"><g class="roll"><circle r="${rad}" fill="#1c1a24" stroke="#c9a14a" stroke-width="4"/><path d="M${-rad} 0H${rad}M0 ${-rad}V${rad}" stroke="#c9a14a" stroke-width="3"/><circle r="4" fill="#c9a14a"/></g></g>`
}

// A steam engine and its wagons, facing right with the rails at y = 0.
function train() {
  let cars = ''

  for (let i = 0; i < 4; i++) {
    const x = -200 * (i + 1) - 20
    const color = ['#2f7a54', '#3a62b0', '#8a4ab0', '#d8862c'][i]
    let load = ''

    if (i % 2 === 0) load = gift(x + 24, -92, 56, 44, '#d93a4a', '#ffd257') + gift(x + 96, -92, 64, 54, '#3a7ad0', '#fff')
    else for (let w = 0; w < 3; w++) load += `<rect x="${x + 16 + w * 52}" y="-78" width="36" height="34" rx="6" fill="#ffd978"/>`

    cars += `${i % 2 === 0 ? `<rect x="${x}" y="-92" width="180" height="62" rx="8" fill="${color}"/>` : `<rect x="${x}" y="-100" width="180" height="70" rx="10" fill="${color}"/><rect x="${x - 6}" y="-110" width="192" height="14" rx="7" fill="#eef3ff"/>`}${load}<path d="M${x + 180} -40h20" stroke="#3a2a20" stroke-width="7"/>${wheel(x + 40, -24, 24)}${wheel(x + 140, -24, 24)}`
  }

  return (
    cars +
    `<rect x="0" y="-150" width="92" height="120" rx="8" fill="#c8323a"/><rect x="-10" y="-164" width="112" height="18" rx="8" fill="#eef3ff"/><rect x="18" y="-128" width="54" height="42" rx="6" fill="#ffd978"/>` +
    `<rect x="86" y="-108" width="150" height="72" rx="30" fill="#c8323a"/><path d="M122 -108v72M176 -108v72" stroke="#c9a14a" stroke-width="6"/><rect x="190" y="-160" width="28" height="56" fill="#2a2630"/><rect x="182" y="-172" width="44" height="16" rx="5" fill="#c9a14a"/><circle cx="234" cy="-86" r="13" fill="#ffe9a8"/><path d="M234 -86l190 -40v96z" fill="url(#beam)"/>` +
    `<path d="M228 -36h20l26 34h-46z" fill="#c9a14a"/><circle cx="144" cy="-108" r="24" fill="none" stroke="#2f7a44" stroke-width="11"/><circle cx="144" cy="-86" r="7" fill="#ffd257"/>` +
    wheel(38, -34, 34) + wheel(122, -24, 24) + wheel(190, -24, 24) +
    smoke(204, -188, '#e8ecfa') + smoke(150, -200, '#e8ecfa')
  )
}

export function buildScene() {
  const r = rng(55)
  let stars = ''
  let far = ''
  let near = ''
  let sleepers = ''
  let village = ''

  for (let i = 0; i < 130; i++) stars += `<circle class="tw" style="--d:${r1(2 + r() * 4)}s;--l:${r1(-r() * 5)}s" cx="${r1(r() * W)}" cy="${r1(r() * 330)}" r="${r1(0.6 + r() * 1.3)}" fill="#fff"/>`

  for (let i = 0; i < 60; i++) {
    const x = r1(i * 28 + r() * 20)
    const y = r1(560 + Math.sin(i * 0.33) * 26)
    const h = r1(30 + r() * 50)

    far += `<path d="M${x} ${r1(y - h)}l${r1(h * 0.3)} ${h}h${r1(-h * 0.6)}z" fill="#2a3a66"/>`
  }

  for (let i = 0; i < 9; i++) {
    const x = 90 + i * 66
    const y = r1(540 + Math.sin(i * 1.7) * 18)

    village += `<rect x="${x}" y="${y}" width="50" height="40" fill="#3a2a4a"/><path d="M${x - 8} ${y + 2}L${x + 25} ${r1(y - 30)}L${x + 58} ${y + 2}Z" fill="#dfe8ff"/><rect class="tw" style="--l:${r1(-i * 0.8)}s;--d:4s" x="${x + 16}" y="${r1(y + 12)}" width="16" height="16" fill="#ffd978"/>`
  }

  for (let x = 0; x < W; x += 44) sleepers += `<rect x="${x}" y="762" width="22" height="14" fill="#4a2e22"/>`

  for (const x of [60, 190, 1380, 1520]) near += xmasTree(r, x, 898, 150 + (x % 7) * 8, '#1a4a40', '#eaf2ff')

  const body =
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>` + stars +
    `<circle cx="1240" cy="170" r="160" fill="url(#moonglow)"/><circle cx="1240" cy="170" r="60" fill="#fff2d8"/>` +
    `<path d="M0 500Q200 330 430 470T900 430T1340 480T1600 420V900H0Z" fill="#54629c"/>` +
    far + village +
    `<path d="M0 590Q300 540 640 600T1220 570T1600 590V900H0Z" fill="#9aaede"/>` +
    `<path d="M0 660Q400 620 800 668T1600 648V900H0Z" fill="#cdd9f6"/>` +
    // the bridge deck and its arches
    `<path d="M0 778H1600V900H0Z" fill="#6a4a56"/>` + [100, 340, 580, 820, 1060, 1300].map(x => `<path d="M${x} 900v-40a100 66 0 0 1 200 0v40z" fill="#2a2a52"/>`).join('') +
    sleepers + `<path d="M0 760H1600" stroke="#aab4d0" stroke-width="7"/>` +
    lights(0, 790, 400, 790, 14, 16) + lights(400, 790, 800, 790, 14, 16) + lights(800, 790, 1200, 790, 14, 16) + lights(1200, 790, 1600, 790, 14, 16) +
    `<g class="run"><g transform="translate(0 758)">${train()}</g></g>` +
    near + snow(r, 120, '#fff')

  return svg(
    lgrad('sky', [[0, '#10183e'], [0.55, '#40407a'], [1, '#c87a8a']]) + rgrad('moonglow', '#fff2d8', 0.4) + `<linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".5"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></linearGradient>`,
    `.run{transform:translate(980px,0);animation:run 34s linear -20s infinite}
.roll{animation:roll 1.6s linear infinite}
@keyframes run{from{transform:translate(-460px,0)}to{transform:translate(2500px,0)}}
@keyframes roll{from{transform:rotate(0)}to{transform:rotate(360deg)}}`,
    ['run', 'roll'],
    body,
  )
}
