import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Toy Workshop: The toy workshop: elves hammering, parcels riding a conveyor belt, turning gears, shelves of toys and snow past a round window. Dark.
const { theme, problems } = makeColors({
  "label": "Toy Workshop",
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
        "surface-0": "#1a100c",
        "surface-1": "#271812",
        "surface-2": "#342118",
        "surface-3": "#3f291d",
        "text-primary": "#f8ede0",
        "text-secondary": "#ded0c0",
        "text-muted": "#b4a492"
      }
    }
  }
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'toy-workshop', glass: { blur: 12, opacity: 0.55, tint: '#271812' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'toy-workshop') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Toy Workshop: elves making toys while parcels ride a conveyor belt" isInteractive />
  })
}
