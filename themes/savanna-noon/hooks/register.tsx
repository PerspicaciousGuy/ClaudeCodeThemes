import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Savanna Noon: A bright day on the savanna: a high sun, hazy hills, golden grass in bands, flat-topped acacias, two giraffes and a distant elephant on the move, heat shimmer, dust and birds. Light.
const { theme, problems } = makeColors({
  label: 'Savanna Noon',
  only: 'light',
  roles: { accent: '#9a5a14', danger: '#a8281f', success: '#2f6f48', warning: '#865400', pro: '#5e4a9f' },
  light: { gray: { anchors: { 'surface-0': '#eadcb4', 'surface-1': '#f1e6c6', 'surface-2': '#f8f1dc', 'text-primary': '#2a2012', 'text-secondary': '#4d3f28', 'text-muted': '#645238' } } }
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'savanna-noon', glass: { blur: 8, opacity: 0.6, tint: '#f6ecca' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'savanna-noon') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Savanna Noon" isInteractive />
  })
}
