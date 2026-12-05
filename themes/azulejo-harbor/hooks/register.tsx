import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Azulejo Harbor: A panel of blue-and-white ceramic tiles forming a sailing ship, a sun and rolling waves, with waves rolling across the tiles, a bobbing ship, passing gulls and a glint sweeping the glaze. Light.
const { theme, problems } = makeColors({
  "label": "Azulejo Harbor",
  "only": "light",
  "roles": {
    "accent": "#1f4fa3",
    "danger": "#a32f2c",
    "success": "#276a3c",
    "warning": "#7d590a",
    "pro": "#5e4c96"
  },
  "light": {
    "gray": {
      "anchors": {
        "surface-0": "#e4ebf2",
        "surface-1": "#eef3f8",
        "surface-2": "#f7fafd",
        "text-primary": "#16213a",
        "text-secondary": "#2c3a58",
        "text-muted": "#46567a"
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
  backdrop: { scene: 'azulejo-harbor', glass: { blur: 10, opacity: 0.62, tint: '#eef3f8' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'azulejo-harbor') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Azulejo Harbor: a blue-and-white azulejo tile panel showing a sailing ship, a sun and rolling waves" isInteractive />
  })
}
