import {
  NConfigProvider,
  NDialogProvider,
  NMessageProvider,
  darkTheme,
  dateZhCN,
  zhCN,
} from 'naive-ui'
import { defineComponent, h, shallowRef } from 'vue'
import type { ThemeMode } from '@/domain/themeMode'
import { createVueShowcase } from '@/showcases/vue-island/createVueShowcase'
import NaiveUiShowcase from './NaiveUiShowcase.vue'

const themeMode = shallowRef<ThemeMode>('light')

const createNaiveUiRoot = (mode: ThemeMode) => {
  themeMode.value = mode
  return defineComponent({
    name: 'NaiveUiShowcaseRoot',
    setup() {
      return () =>
        h(
          NConfigProvider,
          {
            locale: zhCN,
            dateLocale: dateZhCN,
            theme: themeMode.value === 'dark' ? darkTheme : null,
          },
          {
            default: () =>
              h(NMessageProvider, null, {
                default: () =>
                  h(NDialogProvider, null, {
                    default: () => h(NaiveUiShowcase),
                  }),
              }),
          },
        )
    },
  })
}

export const mountNaiveUiShowcase = createVueShowcase({
  createRoot: createNaiveUiRoot,
  applyMode: (mode) => {
    themeMode.value = mode
  },
})
