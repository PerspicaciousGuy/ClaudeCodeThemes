import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Christmas Morning: A bright Christmas morning outdoors: a snowy house with a wreath and lights, a decorated fir with presents, a waving snowman, children with a sled and falling snow. Light.
const { theme, problems } = makeColors({
  "label": "Christmas Morning",
  "only": "light",
  "roles": {
    "accent": "#b3243a",
    "danger": "#a32f2c",
    "success": "#276a3c",
    "warning": "#7d590a",
    "pro": "#5e4c96"
  },
  "light": {
    "gray": {
      "anchors": {
        "surface-0": "#dce8f6",
        "surface-1": "#ecf3fc",
        "surface-2": "#f8fbff",
        "text-primary": "#1c2638",
        "text-secondary": "#333f54",
        "text-muted": "#4c586e"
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
  backdrop: { scene: 'christmas-morning', glass: { blur: 8, opacity: 0.6, tint: '#ecf3fc' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'christmas-morning') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Christmas Morning: a snowy house, a decorated tree, a snowman and children on a bright Christmas morning" isInteractive />
  })
}
