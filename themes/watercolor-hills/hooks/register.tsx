import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Watercolor Hills: A painted countryside: washes of colour bleeding across the sky, layered hills with dried-paint edges, hot-air balloons, a cottage, wildflowers and drifting seeds. Light.
const { theme, problems } = makeColors({
  "label": "Watercolor Hills",
  "only": "light",
  "roles": {
    "accent": "#a84458",
    "danger": "#a63030",
    "success": "#2e6a46",
    "warning": "#7e5a0a",
    "pro": "#664a96"
  },
  "light": {
    "gray": {
      "anchors": {
        "surface-0": "#ede4d3",
        "surface-1": "#f5eee1",
        "surface-2": "#fbf7ef",
        "text-primary": "#272b38",
        "text-secondary": "#414757",
        "text-muted": "#575d6f"
      }
    },
    "git": {
      "added": "#1c6430",
      "removed": "#a22e28",
      "modified": "#664a06",
      "merged": "#5e4290",
      "closed": "#4a505a",
      "conflicting": "#7e3c08",
      "draft": "#4a505a"
    }
  }
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'watercolor-hills', glass: { blur: 8, opacity: 0.6, tint: '#f5eee1' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'watercolor-hills') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Watercolor Hills: soft washes of colour, layered painted hills, two hot-air balloons, a cottage, wildflowers and drifting seeds" isInteractive />
  })
}
