import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Stitch Cottage: A cross-stitch sampler on cream linen: a cottage with a red roof, a round tree, green hills, a sun with rays and a flower border, all made of X stitches, with smoke curling up. Light.
const { theme, problems } = makeColors({
  label: 'Stitch Cottage',
  only: 'light',
  roles: { accent: '#a8322a', danger: '#a8281f', success: '#2f6f48', warning: '#865400', pro: '#5e4a9f' },
  light: { gray: { anchors: { 'surface-0': '#e6dac0', 'surface-1': '#eee4ce', 'surface-2': '#f7f0e0', 'text-primary': '#2b2118', 'text-secondary': '#4f4234', 'text-muted': '#665646' } } }
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'stitch-cottage', glass: { blur: 6, opacity: 0.62, tint: '#f3ead5' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'stitch-cottage') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Stitch Cottage" isInteractive />
  })
}
