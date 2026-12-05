import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Umbrella Crossing: A rainy crosswalk at night seen from straight above: people walking both ways under round umbrellas, rain rings spreading on wet asphalt and neon staining the pavement. Dark.
const { theme, problems } = makeColors({
  label: 'Umbrella Crossing',
  only: 'dark',
  roles: { accent: '#ff6fa8', danger: '#ff8a7a', success: '#8fcf8a', warning: '#f0c45a', pro: '#b9a4f0' },
  dark: { gray: { anchors: { 'surface-0': '#101218', 'surface-1': '#171a22', 'surface-2': '#20242e', 'surface-3': '#292e3a', 'text-primary': '#eef1f8', 'text-secondary': '#c3c9d8', 'text-muted': '#97a0b4' } } }
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'umbrella-crossing', glass: { blur: 8, opacity: 0.6, tint: '#12141b' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'umbrella-crossing') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Umbrella Crossing" isInteractive />
  })
}
