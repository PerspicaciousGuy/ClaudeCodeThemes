import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Clockwork Orrery: A brass orrery in a night study: five planets ride their arms around a glowing sun beside a turning gear train, a swinging pendulum clock, a moonlit window and a lamp with drifting dust. Dark.
const { theme, problems } = makeColors({
  "label": "Clockwork Orrery",
  "only": "dark",
  "roles": {
    "accent": "#f0b44c",
    "danger": "#ef706a",
    "success": "#6fd0a0",
    "warning": "#e8c65a",
    "pro": "#b8a0f0"
  },
  "dark": {
    "gray": {
      "anchors": {
        "surface-0": "#060c1e",
        "surface-1": "#0d1630",
        "surface-2": "#141f3f",
        "surface-3": "#182348",
        "text-primary": "#f1ece0",
        "text-secondary": "#d4cbb8",
        "text-muted": "#a99f8b"
      }
    }
  }
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'clockwork-orrery', glass: { blur: 12, opacity: 0.5, tint: '#0d1630' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'clockwork-orrery') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Clockwork Orrery: a brass orrery with five orbiting planets, a train of turning gears, a pendulum clock, a moonlit window and a desk lamp" isInteractive />
  })
}
