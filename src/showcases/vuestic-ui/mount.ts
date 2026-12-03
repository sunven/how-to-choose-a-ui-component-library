import { defineComponent, h } from 'vue'
import { createVuestic, useColors } from 'vuestic-ui'
// Full CSS; vite plugin scopes leaky globals under .vuestic-island (see vite.config.ts)
import 'vuestic-ui/dist/vuestic-ui.css'
// Default icon set: Material Icons (chevrons otherwise render as raw "expand_more")
import 'material-icons/iconfont/material-icons.css'
import { createVueShowcase } from '@/showcases/vue-island/createVueShowcase'
import VuesticShowcase from './VuesticShowcase.vue'

let applyPreset: ((presetName: string) => boolean | undefined) | undefined

/** Captures Vuestic's reactive color-preset setter for Theme Mode changes. */
const Root = defineComponent({
  name: 'VuesticShowcaseRoot',
  setup() {
    applyPreset = useColors().applyPreset
    return () => h(VuesticShowcase)
  },
})

export const mountVuesticShowcase = createVueShowcase({
  createRoot: () => Root,
  configureApp: (app, mode) => {
    app.use(
      createVuestic({
        config: {
          colors: {
            currentPresetName: mode === 'dark' ? 'dark' : 'light',
          },
        },
      }),
    )
  },
  applyMode: (mode) => {
    applyPreset?.(mode === 'dark' ? 'dark' : 'light')
  },
  cleanup: () => {
    applyPreset = undefined
  },
})
