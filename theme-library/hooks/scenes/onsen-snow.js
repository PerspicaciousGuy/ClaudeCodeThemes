// Vector art on a 1600x900 canvas.
// Pure SVG + CSS animation: no script, nothing loaded.

const W = 1600
const H = 900

const P = {
  sky: [[0, '#040813'], [0.55, '#0c1730'], [1, '#1b2b4a']],
  far: '#17233f', mid: '#10192f', snow: '#dfe9f6', snowShade: '#9fb2cf',
  pine: ['#0c1a1f', '#10242a'], trunk: '#1c1511',
  rock: ['#4a5368', '#343b4d'], rockSnow: '#e8f0fa',
  water: ['#2f8f9a', '#1a5a6e'],
  lantern: '#ff9a4a', lanternHi: '#ffd08a', post: '#2a1c14',
  fur: '#8a5a3a', furDark: '#5e3a24', face: '#e8a58f',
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

function stars(r) {
  let out = ''

  for (let i = 0; i < 70; i++) {
    const x = r1(r() * W)
    const y = r1(r() * 330)

    out += `<circle class="tw" style="--d:${r1(2.5 + r() * 4)}s;--l:${r1(-r() * 6)}s" cx="${x}" cy="${y}" r="${r1(0.8 + r() * 1.3)}" fill="#e6eeff"/>`
  }

  return out
}

function mountains() {
  return (
    `<path d="M0 470L150 360L240 420L390 290L520 400L640 340L780 450L920 330L1060 420L1210 300L1360 410L1480 350L1600 430V560H0Z" fill="${P.far}"/>` +
    `<path d="M390 290L350 330L376 322L392 348L410 320L436 334Z M1210 300L1176 336L1198 330L1214 352L1232 326L1252 338Z M920 330L890 362L910 358L924 376L940 354L958 364Z" fill="${P.snow}" opacity=".5"/>` +
    `<path d="M0 520Q200 470 420 510T820 500T1220 505T1600 490V600H0Z" fill="${P.mid}"/>`
  )
}

// A snowy pine: stacked triangles, each with a white cap along its top edge.
function pine(x, base, s) {
  let out = `<rect x="${x - 7 * s}" y="${base - 30 * s}" width="${14 * s}" height="${30 * s}" fill="${P.trunk}"/>`

  for (let i = 0; i < 5; i++) {
    const y = base - 24 * s - i * 54 * s
    const w = (100 - i * 16) * s

    out += `<path d="M${x - w} ${y}L${x} ${y - 82 * s}L${x + w} ${y}Z" fill="${P.pine[i % 2]}"/>`
    out += `<path d="M${x - w * 0.62} ${y - 31 * s}L${x} ${y - 82 * s}L${x + w * 0.62} ${y - 31 * s}Q${x + w * 0.2} ${y - 44 * s} ${x} ${y - 36 * s}Q${x - w * 0.2} ${y - 48 * s} ${x - w * 0.62} ${y - 31 * s}Z" fill="${P.snow}"/>`
  }

  return out
}

function lantern(x, y) {
  return (
    `<rect x="${x - 4}" y="${y}" width="8" height="${760 - y}" fill="${P.post}"/>` +
    `<g class="glow"><circle cx="${x}" cy="${y - 4}" r="150" fill="url(#lanternglow)"/></g>` +
    `<rect x="${x - 20}" y="${y - 46}" width="40" height="8" rx="3" fill="${P.post}"/>` +
    `<path d="M${x - 18} ${y - 38}Q${x - 26} ${y - 10} ${x - 18} ${y + 18}H${x + 18}Q${x + 26} ${y - 10} ${x + 18} ${y - 38}Z" fill="${P.lantern}"/>` +
    `<path d="M${x - 9} ${y - 38}Q${x - 14} ${y - 10} ${x - 9} ${y + 18}H${x + 9}Q${x + 14} ${y - 10} ${x + 9} ${y - 38}Z" fill="${P.lanternHi}" opacity=".85"/>` +
    `<rect x="${x - 18}" y="${y + 18}" width="36" height="6" rx="3" fill="${P.post}"/>` +
    `<ellipse cx="${x}" cy="${y - 48}" rx="21" ry="6" fill="${P.snow}"/>`
  )
}

function pool(r) {
  let rocks = ''

  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2
    const cx = 800 + Math.cos(a) * 372
    const cy = 700 + Math.sin(a) * 82
    const rx = 36 + r() * 22
    const ry = 18 + r() * 12

    rocks += `<g><ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="${P.rock[i % 2]}"/>${Math.sin(a) < 0.4 ? `<path d="M${r1(cx - rx * 0.8)} ${r1(cy - ry * 0.2)}Q${r1(cx)} ${r1(cy - ry * 1.5)} ${r1(cx + rx * 0.8)} ${r1(cy - ry * 0.2)}Q${r1(cx)} ${r1(cy - ry * 0.7)} ${r1(cx - rx * 0.8)} ${r1(cy - ry * 0.2)}Z" fill="${P.rockSnow}"/>` : ''}</g>`
  }

  return (
    `<ellipse cx="800" cy="712" rx="410" ry="104" fill="#000" opacity=".35"/>` +
    `<ellipse cx="800" cy="702" rx="372" ry="82" fill="url(#water)"/>` +
    `<g class="shim"><ellipse cx="800" cy="702" rx="300" ry="58" fill="none" stroke="#9fe6e6" stroke-width="2" opacity=".35"/><ellipse cx="800" cy="702" rx="210" ry="40" fill="none" stroke="#9fe6e6" stroke-width="2" opacity=".3"/></g>` +
    `<ellipse cx="466" cy="720" rx="62" ry="12" fill="${P.lantern}" opacity=".35"/><ellipse cx="1134" cy="720" rx="62" ry="12" fill="${P.lantern}" opacity=".35"/>` +
    rocks
  )
}

function macaque() {
  return (
    `<g transform="translate(740 700)">` +
    `<ellipse cx="0" cy="26" rx="62" ry="16" fill="${P.water[1]}" opacity=".5"/>` +
    `<ellipse cx="0" cy="8" rx="52" ry="30" fill="${P.fur}"/>` +
    `<circle cx="-40" cy="-30" r="18" fill="${P.furDark}"/><circle cx="40" cy="-30" r="18" fill="${P.furDark}"/>` +
    `<circle cx="-40" cy="-30" r="9" fill="${P.face}"/><circle cx="40" cy="-30" r="9" fill="${P.face}"/>` +
    `<ellipse cx="0" cy="-30" rx="46" ry="44" fill="${P.fur}"/>` +
    `<path d="M-44 -48Q-30 -80 0 -78Q30 -80 44 -48Q20 -62 0 -60Q-20 -62 -44 -48Z" fill="${P.snow}"/>` +
    `<ellipse cx="0" cy="-20" rx="31" ry="27" fill="${P.face}"/>` +
    `<ellipse cx="-13" cy="-30" rx="5.5" ry="6.5" fill="#2a1612"/><ellipse cx="13" cy="-30" rx="5.5" ry="6.5" fill="#2a1612"/>` +
    `<g class="blink"><ellipse cx="-13" cy="-30" rx="6.5" ry="7.5" fill="${P.face}"/><ellipse cx="13" cy="-30" rx="6.5" ry="7.5" fill="${P.face}"/><path d="M-19 -29Q-13 -25 -7 -29M7 -29Q13 -25 19 -29" fill="none" stroke="#2a1612" stroke-width="2.4" stroke-linecap="round"/></g>` +
    `<ellipse cx="0" cy="-14" rx="11" ry="7" fill="#d9907a"/><circle cx="-4" cy="-15" r="1.6" fill="#7a3d30"/><circle cx="4" cy="-15" r="1.6" fill="#7a3d30"/>` +
    `<path d="M-7 -6Q0 -2 7 -6" fill="none" stroke="#7a3d30" stroke-width="2" stroke-linecap="round"/>` +
    `<ellipse cx="0" cy="26" rx="62" ry="12" fill="${P.water[0]}" opacity=".78"/>` +
    `</g>`
  )
}

function steam(r) {
  let out = ''

  for (let i = 0; i < 9; i++) {
    const x = 560 + i * 60 + r() * 24
    const s = 0.9 + r() * 0.7

    out += `<g class="steam" style="--d:${r1(9 + r() * 6)}s;--l:${r1(-r() * 14)}s"><path d="M${r1(x)} 690C${r1(x - 24 * s)} 650 ${r1(x + 26 * s)} 610 ${r1(x - 6 * s)} 568S${r1(x + 22 * s)} 500 ${r1(x)} 462" fill="none" stroke="#dbe8f2" stroke-width="${r1(14 * s)}" stroke-linecap="round" opacity=".5"/></g>`
  }

  return out
}

function snowfall(r) {
  let out = ''

  for (let i = 0; i < 64; i++) {
    out += `<g class="flake" style="--x:${r1((r() - 0.5) * 90)}px;--d:${r1(12 + r() * 12)}s;--l:${r1(-r() * 24)}s"><circle cx="${r1(r() * W)}" cy="-20" r="${r1(1.6 + r() * 2.6)}" fill="#fff"/></g>`
  }

  return out
}

export function buildScene() {
  const r = rng(97)

  const defs =
    vgrad('sky', P.sky) +
    vgrad('water', P.water.map((c, i) => [i, c])) +
    vgrad('ground', [[0, '#8a9dbf'], [1, '#4d5f86']]) +
    rgrad('lanternglow', '#ff9a4a', 0.5) +
    rgrad('moonglow', '#cdd9ff', 0.4)

  const classes = ['tw', 'steam', 'flake', 'glow', 'blink', 'shim', 'cloud']
  const css = `
.tw{animation:tw var(--d,4s) ease-in-out infinite alternate;animation-delay:var(--l,0s)}
.steam{animation:steam var(--d,10s) ease-in-out infinite;animation-delay:var(--l,0s)}
.flake{animation:flake var(--d,16s) linear infinite;animation-delay:var(--l,0s)}
.glow{animation:glow 3.2s ease-in-out infinite alternate}
.blink{animation:blink 7s infinite;transform-box:fill-box;transform-origin:center}
.shim{animation:shim 6s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}
.cloud{animation:cloud 80s ease-in-out infinite alternate}
@keyframes tw{from{opacity:.25}to{opacity:1}}
@keyframes steam{0%{transform:translateY(40px) scaleX(.9);opacity:0}20%{opacity:.7}60%{opacity:.4}100%{transform:translateY(-70px) scaleX(1.2);opacity:0}}
@keyframes flake{0%{transform:translate(0,0);opacity:0}6%{opacity:.9}94%{opacity:.9}100%{transform:translate(var(--x),960px);opacity:0}}
@keyframes glow{from{opacity:.75}to{opacity:1}}
@keyframes blink{0%,92%{opacity:0}94%,97%{opacity:1}100%{opacity:0}}
@keyframes shim{from{transform:scale(.97)}to{transform:scale(1.03)}}
@keyframes cloud{from{transform:translateX(-50px)}to{transform:translateX(70px)}}
@media (prefers-reduced-motion:reduce){${classes.map(c => '.' + c).join(',')}{animation:none}}
`

  const body =
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>` +
    stars(r) +
    `<circle cx="330" cy="170" r="170" fill="url(#moonglow)"/><circle cx="330" cy="170" r="34" fill="#f2efd9"/><circle cx="344" cy="162" r="30" fill="#0c1730" opacity=".0"/>` +
    `<g class="cloud"><ellipse cx="640" cy="230" rx="130" ry="18" fill="#26385e" opacity=".6"/><ellipse cx="720" cy="216" rx="90" ry="14" fill="#26385e" opacity=".5"/></g>` +
    mountains() +
    pine(110, 640, 1.05) + pine(250, 600, 0.8) + pine(1470, 650, 1.1) + pine(1340, 600, 0.78) + pine(60, 780, 1.5) + pine(1560, 790, 1.5) +
    `<rect y="620" width="${W}" height="${H - 620}" fill="url(#ground)" opacity=".0"/>` +
    `<path d="M0 640Q300 600 560 640T1040 640T1600 620V${H}H0Z" fill="url(#ground)"/>` +
    pool(r) +
    macaque() +
    lantern(466, 590) + lantern(1134, 590) +
    steam(r) +
    snowfall(r)

  return svg(defs, css, body)
}
