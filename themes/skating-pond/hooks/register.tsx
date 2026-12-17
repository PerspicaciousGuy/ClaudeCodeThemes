import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Skating Pond: A frozen pond at dusk: skaters gliding under strings of lights, lamp posts, a warm cabin, snowy woods and mountains. Dark.
const { theme, problems } = makeColors({
  "label": "Skating Pond",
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
        "surface-0": "#141834",
        "surface-1": "#1e2344",
        "surface-2": "#282e56",
        "surface-3": "#303764",
        "text-primary": "#f4f1fa",
        "text-secondary": "#d8d5e6",
        "text-muted": "#aca9c0"
      }
    }
  }
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'skating-pond', glass: { blur: 12, opacity: 0.55, tint: '#1e2344' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'skating-pond') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Skating Pond: skaters on a frozen pond under strings of lights" isInteractive />
  })
}
