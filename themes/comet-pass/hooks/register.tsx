import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Comet Pass: A comet with a long glowing tail sweeping past a ringed ice world, with dust and ion tails, a small moon and slow-moving stars. Dark.
const { theme, problems } = makeColors({
  "label": "Comet Pass",
  "only": "dark",
  "roles": {
    "accent": "#7fd6ff",
    "danger": "#ef706a",
    "success": "#6fd0a0",
    "warning": "#e8c65a",
    "pro": "#b8a0f0"
  },
  "dark": {
    "gray": {
      "anchors": {
        "surface-0": "#050b17",
        "surface-1": "#0c1628",
        "surface-2": "#142138",
        "surface-3": "#192a46",
        "text-primary": "#eef3fa",
        "text-secondary": "#cdd8e8",
        "text-muted": "#a2b2c9"
      }
    }
  }
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'comet-pass', glass: { blur: 12, opacity: 0.5, tint: '#0c1628' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'comet-pass') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Comet Pass: a comet with a long bright tail passing a ringed blue ice planet and a small moon" isInteractive />
  })
}
