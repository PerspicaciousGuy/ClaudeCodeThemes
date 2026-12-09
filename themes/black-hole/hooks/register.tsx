import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Black Hole: A black hole with a glowing tilted accretion disc, light bent over its top and bottom, a hot spinning ring, drifting stars and a doomed star stretching toward it. Dark.
const { theme, problems } = makeColors({
  "label": "Black Hole",
  "only": "dark",
  "roles": {
    "accent": "#ffb347",
    "danger": "#ef706a",
    "success": "#6fd0a0",
    "warning": "#e8c65a",
    "pro": "#b8a0f0"
  },
  "dark": {
    "gray": {
      "anchors": {
        "surface-0": "#07070f",
        "surface-1": "#0e0e1a",
        "surface-2": "#161625",
        "surface-3": "#1b1b2d",
        "text-primary": "#f3eee6",
        "text-secondary": "#d6cfc3",
        "text-muted": "#a9a398"
      }
    }
  }
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'black-hole', glass: { blur: 12, opacity: 0.5, tint: '#0e0e1a' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'black-hole') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Black Hole: a black hole with a glowing orange accretion disc and bent light against a field of stars" isInteractive />
  })
}
