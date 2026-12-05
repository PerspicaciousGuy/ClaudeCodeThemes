import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Onsen Snow: A stone hot spring at night among snowy pines: steam curls up, snow falls, paper lanterns glow and a macaque soaks and blinks. Dark.
const { theme, problems } = makeColors({
  "label": "Onsen Snow",
  "only": "dark",
  "roles": {
    "accent": "#ff9a5c",
    "danger": "#ef706a",
    "success": "#6fd0a0",
    "warning": "#e8c65a",
    "pro": "#b8a0f0"
  },
  "dark": {
    "gray": {
      "anchors": {
        "surface-0": "#070d1a",
        "surface-1": "#0e1628",
        "surface-2": "#162036",
        "surface-3": "#1b2640",
        "text-primary": "#eef0f6",
        "text-secondary": "#cdd3e2",
        "text-muted": "#a2abc2"
      }
    }
  }
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'onsen-snow', glass: { blur: 12, opacity: 0.5, tint: '#0e1628' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'onsen-snow') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Onsen Snow: a steaming stone hot spring at night with snowy pines, glowing paper lanterns and a macaque soaking in the water" isInteractive />
  })
}
