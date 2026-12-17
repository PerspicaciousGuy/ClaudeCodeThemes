import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Gingerbread House: A candy land with a gingerbread house: icing and gumdrops, candy canes, swaying lollipop trees, hopping gingerbread people and sugar snow. Light.
const { theme, problems } = makeColors({
  "label": "Gingerbread House",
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
        "surface-0": "#f6e2e6",
        "surface-1": "#fbeef0",
        "surface-2": "#fff8f8",
        "text-primary": "#3a1f24",
        "text-secondary": "#523338",
        "text-muted": "#6c4a50"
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
  backdrop: { scene: 'gingerbread-house', glass: { blur: 8, opacity: 0.62, tint: '#fbeef0' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'gingerbread-house') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Gingerbread House: a gingerbread house among candy canes and lollipops" isInteractive />
  })
}
