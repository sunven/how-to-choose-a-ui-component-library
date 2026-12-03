/* @vitest-environment jsdom */

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { beforeEach, describe, expect, it } from 'vitest'
import { THEME_MODE_STORAGE_KEY, themeModeStore } from './themeMode'

beforeEach(() => {
  localStorage.clear()
  themeModeStore.hydrate()
})

function documentState() {
  return {
    darkClass: document.documentElement.classList.contains('dark'),
    colorScheme: document.documentElement.style.colorScheme,
    arcoTheme: document.body.getAttribute('arco-theme'),
    themeMode: document.body.getAttribute('theme-mode'),
  }
}

describe('themeModeStore', () => {
  it('applies and persists dark mode, then clears it', () => {
    themeModeStore.set('dark')

    expect(localStorage.getItem(THEME_MODE_STORAGE_KEY)).toBe('dark')
    expect(documentState()).toEqual({
      darkClass: true,
      colorScheme: 'dark',
      arcoTheme: 'dark',
      themeMode: 'dark',
    })

    themeModeStore.set('light')

    expect(localStorage.getItem(THEME_MODE_STORAGE_KEY)).toBe('light')
    expect(documentState()).toEqual({
      darkClass: false,
      colorScheme: 'light',
      arcoTheme: null,
      themeMode: null,
    })
  })

  it('hydrates the stored mode and toggles it', () => {
    localStorage.setItem(THEME_MODE_STORAGE_KEY, 'dark')

    expect(themeModeStore.hydrate()).toBe('dark')
    expect(documentState().darkClass).toBe(true)

    expect(themeModeStore.toggle()).toBe('light')
    expect(localStorage.getItem(THEME_MODE_STORAGE_KEY)).toBe('light')
    expect(documentState().darkClass).toBe(false)
  })

  it('keeps the boot script in index.html on the same storage key', () => {
    const html = readFileSync(resolve('index.html'), 'utf8')
    expect(html).toContain(`localStorage.getItem('${THEME_MODE_STORAGE_KEY}')`)
  })
})
