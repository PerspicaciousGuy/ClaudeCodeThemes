import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Waterfall Gorge: Daylight falls in a green gorge: water pouring down layered cliffs, rising spray, a rainbow, a turquoise pool, ferns, birds and butterflies. Light.
const { theme, problems } = makeColors({
  "label": "Waterfall Gorge",
  "only": "light",
  "roles": {
    "accent": "#0f6674",
    "danger": "#a4322c",
    "success": "#256834",
    "warning": "#7a5806",
    "pro": "#564a96"
  },
  "light": {
    "gray": {
      "anchors": {
        "surface-0": "#dce9e3",
        "surface-1": "#e9f2ed",
        "surface-2": "#f5faf7",
        "text-primary": "#102628",
        "text-secondary": "#2a4244",
        "text-muted": "#425759"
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
  backdrop: { scene: 'waterfall-gorge', glass: { blur: 9, opacity: 0.6, tint: '#e9f2ed' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'waterfall-gorge') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Waterfall Gorge: two waterfalls pouring down layered cliffs into a turquoise pool, spray, a rainbow, ferns, birds and butterflies" isInteractive />
  })
}
