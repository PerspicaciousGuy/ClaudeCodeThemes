import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Village Morning: A Japanese village in the morning: tiled roofs under a snow-capped mountain, a red bridge over a koi stream, a persimmon tree, chimney smoke and swallows. Light.
const { theme, problems } = makeColors({
  "label": "Village Morning",
  "only": "light",
  "roles": {
    "accent": "#b3402a",
    "danger": "#a32f2c",
    "success": "#276a3c",
    "warning": "#7d590a",
    "pro": "#5e4c96"
  },
  "light": {
    "gray": {
      "anchors": {
        "surface-0": "#e8dfce",
        "surface-1": "#f1eadc",
        "surface-2": "#f9f4ea",
        "text-primary": "#20242e",
        "text-secondary": "#3a404e",
        "text-muted": "#535a68"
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
  backdrop: { scene: 'village-morning', glass: { blur: 8, opacity: 0.6, tint: '#f1eadc' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'village-morning') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Village Morning: tiled-roof houses, a red arched bridge over a koi stream, a snow-capped mountain, a pagoda, a persimmon tree and swallows" isInteractive />
  })
}
