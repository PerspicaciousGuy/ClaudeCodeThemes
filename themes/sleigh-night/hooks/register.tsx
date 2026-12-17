import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Sleigh Night: Christmas Eve over the rooftops: a sleigh and four reindeer fly across a huge moon above snowy houses with lit windows and smoking chimneys. Dark.
const { theme, problems } = makeColors({
  "label": "Sleigh Night",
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
        "surface-0": "#080d22",
        "surface-1": "#0f1632",
        "surface-2": "#172043",
        "surface-3": "#1d2752",
        "text-primary": "#eef1fb",
        "text-secondary": "#ced4e8",
        "text-muted": "#a0a8c2"
      }
    }
  }
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'sleigh-night', glass: { blur: 10, opacity: 0.55, tint: '#0f1632' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'sleigh-night') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Sleigh Night: a sleigh and reindeer flying past the moon over snowy rooftops" isInteractive />
  })
}
