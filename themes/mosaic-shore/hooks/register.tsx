import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Mosaic Shore: A Roman-style tile mosaic: a golden sun with rays over scalloped blue waves, two fish and a navy border, made of small tesserae with dark grout, a few tiles glinting. Light.
const { theme, problems } = makeColors({
  label: 'Mosaic Shore',
  only: 'light',
  roles: { accent: '#a8442a', danger: '#a8281f', success: '#2f6f48', warning: '#865400', pro: '#5e4a9f' },
  light: { gray: { anchors: { 'surface-0': '#ead9b8', 'surface-1': '#f1e4c8', 'surface-2': '#f8f0dc', 'text-primary': '#2a2218', 'text-secondary': '#4d4030', 'text-muted': '#645642' } } }
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'mosaic-shore', glass: { blur: 6, opacity: 0.64, tint: '#f4e9cf' } },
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
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'mosaic-shore') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Mosaic Shore" isInteractive />
  })
}
