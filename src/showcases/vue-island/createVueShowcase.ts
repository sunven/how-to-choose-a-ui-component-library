import { createApp, type App, type Component } from 'vue'
import type { ThemeMode } from '@/domain/themeMode'
import type { MountVueShowcase } from './VueIslandHost'

export interface VueShowcaseConfig {
  createRoot: (mode: ThemeMode) => Component
  configureApp?: (app: App, mode: ThemeMode) => void
  cleanup?: () => void
  /**
   * Update an already mounted app for a Theme Mode change (official reactive
   * API of the library). Without it the app stays mounted; either the theme is
   * CSS-driven (`html.dark` / body attributes) or the library cannot switch
   * without a remount.
   */
  applyMode?: (mode: ThemeMode) => void
}

export function createVueShowcase(config: VueShowcaseConfig): MountVueShowcase {
  return (element, mode) => {
    const app = createApp(config.createRoot(mode))

    try {
      config.configureApp?.(app, mode)
      app.mount(element)
    } catch (error) {
      config.cleanup?.()
      throw error
    }

    return {
      dispose: () => {
        try {
          app.unmount()
        } finally {
          config.cleanup?.()
        }
      },
      applyMode: config.applyMode,
    }
  }
}
