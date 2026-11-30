import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Lowpoly Lake: A twilight in faceted low-poly style: a violet sky, two ridges of mountains, a faceted moon and a lake of shimmering triangles. Dark.
const { theme, problems } = makeColors({
  label: 'Lowpoly Lake',
  only: 'dark',
  roles: { accent: '#f08aa0', danger: '#ff8a7a', success: '#8fcf8a', warning: '#f0c45a', pro: '#b9a4f0' },
  dark: { gray: { anchors: { 'surface-0': '#14122a', 'surface-1': '#1b1938', 'surface-2': '#252248', 'surface-3': '#2f2b58', 'text-primary': '#f0ecfa', 'text-secondary': '#cbc6e0', 'text-muted': '#a09abf' } } }
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'lowpoly-lake', glass: { blur: 6, opacity: 0.6, tint: '#171430' } },
}

const SCENE = buildScene()

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    // A status line an earlier version pinned stays on screen until it is replaced, so clear it.
    $.ui.status(undefined)

    await $.theme.set(LOOK)

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'lowpoly-lake') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Lowpoly Lake" isInteractive />
  })
}
