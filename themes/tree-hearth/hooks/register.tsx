import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Tree and Hearth: A cosy Christmas Eve indoors: a crackling fire with stockings, a tall lit tree with presents, a sleeping cat, cocoa and snow beyond the window. Dark.
const { theme, problems } = makeColors({
  "label": "Tree and Hearth",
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
        "surface-0": "#140c14",
        "surface-1": "#1f121c",
        "surface-2": "#2a1925",
        "surface-3": "#331f2e",
        "text-primary": "#f7ede2",
        "text-secondary": "#ddcfc2",
        "text-muted": "#b0a196"
      }
    }
  }
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'tree-hearth', glass: { blur: 12, opacity: 0.55, tint: '#1f121c' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'tree-hearth') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Tree and Hearth: a fireplace with stockings, a lit Christmas tree and a sleeping cat" isInteractive />
  })
}
