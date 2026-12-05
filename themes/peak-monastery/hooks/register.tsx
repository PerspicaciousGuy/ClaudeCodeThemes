import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Peak Monastery: A night in the high mountains: layered snow peaks under stars and a crescent moon, a red-walled monastery with golden roofs and flickering windows on a cliff, prayer flags on a line and drifting mist. Dark.
const { theme, problems } = makeColors({
  label: 'Peak Monastery',
  only: 'dark',
  roles: { accent: '#f2b84a', danger: '#ff8a7a', success: '#8fcf8a', warning: '#f0c45a', pro: '#b9a4f0' },
  dark: { gray: { anchors: { 'surface-0': '#0e1228', 'surface-1': '#151a35', 'surface-2': '#1e2445', 'surface-3': '#272f55', 'text-primary': '#eef0fb', 'text-secondary': '#c5cae3', 'text-muted': '#9aa1c4' } } }
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'peak-monastery', glass: { blur: 8, opacity: 0.58, tint: '#10142c' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'peak-monastery') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Peak Monastery" isInteractive />
  })
}
