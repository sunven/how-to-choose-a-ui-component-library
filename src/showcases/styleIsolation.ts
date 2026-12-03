/**
 * L1 style isolation — one owner per stylesheet.
 *
 * While a library is active, Vite (or the library) injects global stylesheets
 * into <head>. On leave we cache the library's own sheets and remove them, so
 * the next library / shell is not polluted. On return we re-apply the cache
 * (ESM CSS side-effects only run once).
 *
 * CSS-in-JS runtimes (Emotion, antd cssinjs, css-render, …) are left alone —
 * their JS cache owns inject/remove; tearing out those nodes breaks remount.
 *
 * ## Ownership rules
 *
 * A node belongs to exactly one library for its whole life:
 * 1. Nodes created by `injectLibraryStyle` carry their library tag up front.
 * 2. Vite-injected nodes are claimed (tagged + owned by an activation) once.
 * 3. An activation never adopts a node tagged for another library, and never
 *    takes over a node another activation already owns.
 *
 * ## Route-switch race
 *
 * React.lazy injects CSS during *render*, but effect cleanups may run later
 * (transition navigations keep the old library mounted while the next one
 * loads). Without a guard, the old library's MutationObserver would claim the
 * incoming library's stylesheet and delete it on leave — Vite will not inject
 * it again, so the incoming library renders unstyled.
 *
 * Fix: React render already knows the incoming library, so the style module is
 * told which library is rendering (`noteLibraryRender`). Stylesheets that
 * appear while a *different* library is rendering are tagged for that incoming
 * library and never claimed by the outgoing one. Cleanup is synchronous, so an
 * incoming activation never sees the outgoing library's nodes.
 */

import { useLayoutEffect } from 'react'
import type { LibraryId } from '@/domain/libraries'

type CachedStyle =
  | { kind: 'style'; cssText: string }
  | { kind: 'link'; href: string }

const styleCache = new Map<LibraryId, CachedStyle[]>()

/** Activation that currently owns the node (defeats StrictMode double-mount). */
const styleActivation = new WeakMap<Element, number>()

let nextActivationId = 1

/** Styles present after shell CSS load; never owned by a showcase library. */
let shellBaseline: Set<Element> | null = null

/**
 * Library whose page React is currently rendering. Updated before commit so
 * stylesheets injected during a lazy chunk load are attributed to the incoming
 * library, not to the one still on screen.
 */
let renderingLibraryId: LibraryId | null = null

export function captureShellStyleBaseline() {
  shellBaseline = new Set(listHeadStylesheets())
}

/** Must run during render, before the commit that may inject library CSS. */
export function noteLibraryRender(libraryId: LibraryId): void {
  renderingLibraryId = libraryId
}

function listHeadStylesheets(): Element[] {
  return Array.from(document.head.querySelectorAll('style, link[rel="stylesheet"]'))
}

function isStylesheetNode(node: Node): node is HTMLStyleElement | HTMLLinkElement {
  if (node instanceof HTMLStyleElement) return true
  if (node instanceof HTMLLinkElement && node.rel === 'stylesheet') return true
  return false
}

/** Skip runtime CSS-in-JS sheets; only manage static / Vite-injected globals. */
function shouldManage(el: HTMLElement): boolean {
  if (el.hasAttribute('data-showcase-lib')) return true
  // Emotion (MUI, etc.)
  if (el.hasAttribute('data-emotion')) return false
  // styled-components
  if (el.hasAttribute('data-styled')) return false
  // Ant Design 5 cssinjs
  if (el.dataset.cssHash != null) return false
  // naive-ui css-render
  if (el.hasAttribute('cssr-id')) return false
  return true
}

function serialize(el: Element): CachedStyle | null {
  if (el instanceof HTMLStyleElement) {
    return { kind: 'style', cssText: el.textContent ?? '' }
  }
  if (el instanceof HTMLLinkElement && el.rel === 'stylesheet' && el.href) {
    return { kind: 'link', href: el.href }
  }
  return null
}

function recreate(item: CachedStyle, libraryId: LibraryId): HTMLElement {
  if (item.kind === 'style') {
    const el = document.createElement('style')
    el.textContent = item.cssText
    el.setAttribute('data-showcase-lib', libraryId)
    return el
  }
  const el = document.createElement('link')
  el.rel = 'stylesheet'
  el.href = item.href
  el.setAttribute('data-showcase-lib', libraryId)
  return el
}

function assignOwner(el: Element, libraryId: LibraryId, activationId: number) {
  styleActivation.set(el, activationId)
  el.setAttribute('data-showcase-lib', libraryId)
}

function reapplyCached(libraryId: LibraryId, activationId: number): Set<Element> {
  const claimed = new Set<Element>()
  const items = styleCache.get(libraryId)
  if (!items?.length) return claimed
  for (const item of items) {
    const el = recreate(item, libraryId)
    assignOwner(el, libraryId, activationId)
    document.head.appendChild(el)
    claimed.add(el)
  }
  return claimed
}

function cacheKey(item: CachedStyle): string {
  return item.kind === 'style'
    ? `style:${item.cssText.length}:${item.cssText.slice(0, 64)}`
    : `link:${item.href}`
}

/** Inject a library-owned stylesheet and tag it for L1 custody. */
export function injectLibraryStyle(
  libraryId: LibraryId,
  cssText: string,
): () => void {
  const el = document.createElement('style')
  el.setAttribute('data-showcase-lib', libraryId)
  el.textContent = cssText
  document.head.appendChild(el)
  return () => {
    el.remove()
  }
}

/**
 * Activate CSS lifecycle for the current Candidate Library.
 * Call on mount; returns a disposer for unmount / library switch.
 */
export function activateLibraryStyles(libraryId: LibraryId): () => void {
  const activationId = nextActivationId++
  const claimed = reapplyCached(libraryId, activationId)

  const claim = (node: Node) => {
    if (!isStylesheetNode(node) || !shouldManage(node)) return
    if (shellBaseline?.has(node)) return

    const tag = node.getAttribute('data-showcase-lib')
    if (tag !== null && tag !== libraryId) return
    if (styleActivation.has(node)) return
    if (renderingLibraryId !== null && renderingLibraryId !== libraryId) {
      // Appeared while another library was rendering (its lazy chunk resolving
      // during a route transition): it belongs to that library. Tag it now so
      // the outgoing activation cannot take it later.
      node.setAttribute('data-showcase-lib', renderingLibraryId)
      return
    }

    assignOwner(node, libraryId, activationId)
    claimed.add(node)
  }

  // React.lazy may inject CSS during render, before this effect runs.
  for (const el of listHeadStylesheets()) {
    claim(el)
  }

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        claim(node)
      }
    }
  })
  observer.observe(document.head, { childList: true })

  return () => {
    observer.disconnect()

    const candidates = new Set(claimed)
    document
      .querySelectorAll(`[data-showcase-lib="${libraryId}"]`)
      .forEach((el) => candidates.add(el))
    claimed.clear()

    const items: CachedStyle[] = []
    const seen = new Set<string>()

    for (const el of candidates) {
      if (!el.isConnected) continue
      if (styleActivation.get(el) !== activationId) continue
      const serialized = serialize(el)
      if (serialized) {
        const key = cacheKey(serialized)
        if (!seen.has(key)) {
          seen.add(key)
          items.push(serialized)
        }
      }
      styleActivation.delete(el)
      el.remove()
    }

    if (items.length > 0) {
      styleCache.set(libraryId, items)
    }
  }
}

/** Hook: bind L1 style lifecycle to the active library route. */
export function useLibraryStyleIsolation(libraryId: LibraryId) {
  // Render-time marker: the incoming library is known before commit, so styles
  // injected while its chunk loads are not credited to the outgoing library.
  noteLibraryRender(libraryId)
  useLayoutEffect(() => activateLibraryStyles(libraryId), [libraryId])
}
