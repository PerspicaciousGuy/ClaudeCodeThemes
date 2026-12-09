import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Nebula Pillars: Towering pillars of gas and dust in a glowing nebula: newborn stars flicker inside the tips, dust drifts and the clouds slowly shift colour. Dark.
const { theme, problems } = makeColors({
  "label": "Nebula Pillars",
  "only": "dark",
  "roles": {
    "accent": "#ff8fb1",
    "danger": "#ef706a",
    "success": "#6fd0a0",
    "warning": "#e8c65a",
    "pro": "#b8a0f0"
  },
  "dark": {
    "gray": {
      "anchors": {
        "surface-0": "#0b0718",
        "surface-1": "#140d2a",
        "surface-2": "#1d1438",
        "surface-3": "#241943",
        "text-primary": "#f4eefa",
        "text-secondary": "#d9cfe6",
        "text-muted": "#aea1c4"
      }
    }
  }
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'nebula-pillars', glass: { blur: 12, opacity: 0.5, tint: '#140d2a' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'nebula-pillars') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Nebula Pillars: tall pillars of glowing gas and dust in a pink and teal nebula with bright stars" isInteractive />
  })
}
