import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Park Poster: A 1930s national-park poster in flat colour: bold peaks, a lake, pines, paper grain and a printed border, with drifting clouds, a breathing sun, shimmering water and a bird crossing. No lettering. Light.
const { theme, problems } = makeColors({
  "label": "Park Poster",
  "only": "light",
  "roles": {
    "accent": "#b5472a",
    "danger": "#a32f2c",
    "success": "#276a3c",
    "warning": "#7d590a",
    "pro": "#5e4c96"
  },
  "light": {
    "gray": {
      "anchors": {
        "surface-0": "#eadcbf",
        "surface-1": "#f3e8cf",
        "surface-2": "#faf2de",
        "text-primary": "#26221c",
        "text-secondary": "#41392d",
        "text-muted": "#5a5142"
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
  backdrop: { scene: 'park-poster', glass: { blur: 8, opacity: 0.6, tint: '#f3e8cf' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'park-poster') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Park Poster: a retro flat-colour park poster with bold mountain peaks, a lake, pines, a sun and a printed border" isInteractive />
  })
}
