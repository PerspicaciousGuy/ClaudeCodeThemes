import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Holiday Express: A holiday steam train loaded with presents crossing a lit bridge through snowy hills at dusk. Dark.
const { theme, problems } = makeColors({
  "label": "Holiday Express",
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
        "surface-0": "#121636",
        "surface-1": "#1b2046",
        "surface-2": "#252b58",
        "surface-3": "#2d3466",
        "text-primary": "#f3f0fa",
        "text-secondary": "#d6d3e6",
        "text-muted": "#aaa7c0"
      }
    }
  }
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'holiday-express', glass: { blur: 12, opacity: 0.55, tint: '#1b2046' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'holiday-express') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Holiday Express: a steam train full of presents crossing a snowy bridge" isInteractive />
  })
}
