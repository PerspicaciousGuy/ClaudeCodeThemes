import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Bakery Window: A bakery shopfront in the morning: shelves of warm bread with rising steam, striped awnings, a swinging pretzel sign, a cat asleep on the sill and sparrows on the pavement. Light.
const { theme, problems } = makeColors({
  "label": "Bakery Window",
  "only": "light",
  "roles": {
    "accent": "#9c421c",
    "danger": "#a42c2c",
    "success": "#326834",
    "warning": "#7a5406",
    "pro": "#6a468e"
  },
  "light": {
    "gray": {
      "anchors": {
        "surface-0": "#ecdcc0",
        "surface-1": "#f4e8d3",
        "surface-2": "#fbf4e6",
        "text-primary": "#2c1c10",
        "text-secondary": "#483322",
        "text-muted": "#614833"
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
  backdrop: { scene: 'bakery-window', glass: { blur: 10, opacity: 0.62, tint: '#f4e8d3' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'bakery-window') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Bakery Window: a shop window full of steaming bread under a striped awning, a pretzel sign, a sleeping cat on a sill, flower pots and sparrows" isInteractive />
  })
}
