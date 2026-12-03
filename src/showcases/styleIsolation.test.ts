/* @vitest-environment jsdom */

import { afterEach, describe, expect, it } from 'vitest'
import {
  activateLibraryStyles,
  captureShellStyleBaseline,
  injectLibraryStyle,
  noteLibraryRender,
} from './styleIsolation'

afterEach(() => {
  document.head.replaceChildren()
})

function injectRawStyle(cssText: string): () => void {
  const el = document.createElement('style')
  el.textContent = cssText
  document.head.appendChild(el)
  return () => el.remove()
}

function headSheets(): Array<[string | null, string | null]> {
  return Array.from(document.head.querySelectorAll('style')).map((el) => [
    el.getAttribute('data-showcase-lib'),
    el.textContent,
  ])
}

describe('injectLibraryStyle', () => {
  it('tags the style for L1 custody and removes it on dispose', () => {
    const dispose = injectLibraryStyle('bootstrap', '.x { color: red; }')
    const style = document.head.querySelector(
      'style[data-showcase-lib="bootstrap"]',
    )

    expect(style?.textContent).toContain('color: red')

    dispose()

    expect(
      document.head.querySelector('style[data-showcase-lib="bootstrap"]'),
    ).toBeNull()
  })
})

describe('activateLibraryStyles', () => {
  it('caches a claimed library style and reapplies it on reactivation', () => {
    captureShellStyleBaseline()
    noteLibraryRender('bulma')
    const removeInjected = injectLibraryStyle('bulma', '.x { color: red; }')
    const dispose = activateLibraryStyles('bulma')

    dispose()
    expect(
      document.head.querySelector('style[data-showcase-lib="bulma"]'),
    ).toBeNull()

    const reactivate = activateLibraryStyles('bulma')
    expect(
      document.head.querySelector('style[data-showcase-lib="bulma"]')
        ?.textContent,
    ).toContain('color: red')

    reactivate()
    removeInjected()
  })

  it('leaves only its own styles on leave and replays them on revisit', () => {
    captureShellStyleBaseline()
    noteLibraryRender('mui')
    const removeInjected = injectRawStyle('.mui-btn { color: red; }')
    const dispose = activateLibraryStyles('mui')

    expect(headSheets()).toEqual([['mui', '.mui-btn { color: red; }']])

    dispose()
    expect(document.head.querySelectorAll('style').length).toBe(0)

    const reactivate = activateLibraryStyles('mui')
    expect(headSheets()).toEqual([['mui', '.mui-btn { color: red; }']])

    reactivate()
    removeInjected()
  })

  it('never adopts another library stylesheet across a revisit cycle', () => {
    captureShellStyleBaseline()

    noteLibraryRender('element-plus')
    const removeA = injectRawStyle('.el-button { color: red; }')
    const disposeA1 = activateLibraryStyles('element-plus')
    disposeA1()

    noteLibraryRender('naive-ui')
    const removeB = injectRawStyle('.n-button { color: blue; }')
    const disposeB1 = activateLibraryStyles('naive-ui')

    // Back to A: B leaves with its own sheet; A's cache replays alone.
    disposeB1()
    const disposeA2 = activateLibraryStyles('element-plus')
    expect(headSheets()).toEqual([
      ['element-plus', '.el-button { color: red; }'],
    ])

    // Back to B: B's cache replays, A's sheet is gone.
    disposeA2()
    noteLibraryRender('naive-ui')
    const disposeB2 = activateLibraryStyles('naive-ui')
    expect(headSheets()).toEqual([['naive-ui', '.n-button { color: blue; }']])

    disposeB2()
    removeA()
    removeB()
  })

  it('does not claim stylesheets injected while another library renders', async () => {
    captureShellStyleBaseline()

    noteLibraryRender('ant-design')
    const removeA = injectRawStyle('.ant-btn { color: red; }')
    const disposeA = activateLibraryStyles('ant-design')

    // B's lazy chunk resolves during a route transition: B is already the
    // rendering library while A is still mounted.
    noteLibraryRender('semi-design')
    const removeB = injectRawStyle('.semi-btn { color: blue; }')
    await Promise.resolve()

    expect(headSheets()).toEqual([
      ['ant-design', '.ant-btn { color: red; }'],
      ['semi-design', '.semi-btn { color: blue; }'],
    ])

    disposeA()
    const disposeB = activateLibraryStyles('semi-design')
    expect(headSheets()).toEqual([['semi-design', '.semi-btn { color: blue; }']])

    disposeB()
    removeA()
    removeB()
  })
})
