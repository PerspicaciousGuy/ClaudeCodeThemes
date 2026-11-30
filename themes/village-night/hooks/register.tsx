import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Village Night: A Japanese village at night: lit paper windows, a glowing stone lantern, a red bridge over a koi stream, fireflies and a full moon above a snow-capped mountain. Dark.
const { theme, problems } = makeColors({
  "label": "Village Night",
  "only": "dark",
  "roles": {
    "accent": "#ffc468",
    "danger": "#ef706a",
    "success": "#6fd0a0",
    "warning": "#e8c65a",
    "pro": "#b8a0f0"
  },
  "dark": {
    "gray": {
      "anchors": {
        "surface-0": "#060c1e",
        "surface-1": "#0d1630",
        "surface-2": "#141f3f",
        "surface-3": "#182348",
        "text-primary": "#eef0fa",
        "text-secondary": "#c6cce6",
        "text-muted": "#9ca5c9"
      }
    }
  }
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'village-night', glass: { blur: 12, opacity: 0.5, tint: '#0d1630' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'village-night') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Village Night: houses with lit paper windows, a glowing stone lantern, a red bridge over a stream, fireflies and a full moon above a mountain" isInteractive />
  })
}
