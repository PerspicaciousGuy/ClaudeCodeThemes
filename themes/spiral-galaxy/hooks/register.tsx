import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Spiral Galaxy: A spiral galaxy seen face-on: dusty arms turn slowly around a bright core among thousands of stars, with a faint companion galaxy and a shooting star now and then. Dark.
const { theme, problems } = makeColors({
  "label": "Spiral Galaxy",
  "only": "dark",
  "roles": {
    "accent": "#9fb4ff",
    "danger": "#ef706a",
    "success": "#6fd0a0",
    "warning": "#e8c65a",
    "pro": "#b8a0f0"
  },
  "dark": {
    "gray": {
      "anchors": {
        "surface-0": "#060a1c",
        "surface-1": "#0d1230",
        "surface-2": "#151b40",
        "surface-3": "#1a2148",
        "text-primary": "#eef0fa",
        "text-secondary": "#cfd4ea",
        "text-muted": "#a3abcc"
      }
    }
  }
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'spiral-galaxy', glass: { blur: 12, opacity: 0.5, tint: '#0d1230' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'spiral-galaxy') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Spiral Galaxy: a spiral galaxy with a bright core and curving arms against a deep blue starfield" isInteractive />
  })
}
