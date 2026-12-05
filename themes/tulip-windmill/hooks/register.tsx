import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Tulip Windmill: Dutch tulip rows run to the horizon past a windmill with turning sails, a canal with a gliding boat, drifting clouds and passing birds. Light.
const { theme, problems } = makeColors({
  "label": "Tulip Windmill",
  "only": "light",
  "roles": {
    "accent": "#b3243a",
    "danger": "#a32f2c",
    "success": "#276a3c",
    "warning": "#7d590a",
    "pro": "#5e4c96"
  },
  "light": {
    "gray": {
      "anchors": {
        "surface-0": "#e6eadb",
        "surface-1": "#f0f3e6",
        "surface-2": "#f8faef",
        "text-primary": "#1f2a24",
        "text-secondary": "#364239",
        "text-muted": "#4f5b51"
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
  backdrop: { scene: 'tulip-windmill', glass: { blur: 8, opacity: 0.6, tint: '#f0f3e6' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'tulip-windmill') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Tulip Windmill: rows of red, yellow and pink tulips leading to a windmill beside a canal with a small boat" isInteractive />
  })
}
