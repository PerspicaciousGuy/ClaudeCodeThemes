import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Solar Eclipse: A total solar eclipse: the moon slides across the sun, the corona streams out and flickers, a diamond ring flashes and stars come out in a darkening sky above a quiet horizon. Dark.
const { theme, problems } = makeColors({
  "label": "Solar Eclipse",
  "only": "dark",
  "roles": {
    "accent": "#ffc94d",
    "danger": "#ef706a",
    "success": "#6fd0a0",
    "warning": "#e8c65a",
    "pro": "#b8a0f0"
  },
  "dark": {
    "gray": {
      "anchors": {
        "surface-0": "#05060a",
        "surface-1": "#0c0e16",
        "surface-2": "#141824",
        "surface-3": "#181d2c",
        "text-primary": "#f2f0ea",
        "text-secondary": "#d0cdc4",
        "text-muted": "#a4a198"
      }
    }
  }
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'solar-eclipse', glass: { blur: 12, opacity: 0.5, tint: '#0c0e16' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'solar-eclipse') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Solar Eclipse: a total solar eclipse with a black moon, a glowing corona and a few stars in a dark sky" isInteractive />
  })
}
