import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Snow Globe: A giant snow globe on a table, a tiny village swirling with snow inside, with presents, a candle, cocoa and soft bokeh lights. Dark.
const { theme, problems } = makeColors({
  "label": "Snow Globe",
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
        "surface-0": "#140f28",
        "surface-1": "#201834",
        "surface-2": "#2b2142",
        "surface-3": "#34284e",
        "text-primary": "#f6eefa",
        "text-secondary": "#dbd0e4",
        "text-muted": "#afa3bc"
      }
    }
  }
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'snow-globe', glass: { blur: 12, opacity: 0.55, tint: '#201834' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'snow-globe') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Snow Globe: a snow globe holding a tiny snowy village" isInteractive />
  })
}
