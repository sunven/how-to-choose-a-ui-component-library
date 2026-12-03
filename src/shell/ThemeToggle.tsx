import { Moon, Sun } from 'lucide-react'
import { useThemeModeControls } from '@/domain/useThemeMode'
import { cn } from '@/lib/cn'

export function ThemeToggle() {
  const { mode, toggle } = useThemeModeControls()
  const isDark = mode === 'dark'

  return (
    <button
      type="button"
      onClick={() => toggle()}
      className={cn(
        'ui-chooser-focus inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors',
        'border-ink-900/10 bg-paper-0 text-ink-500 hover:border-ink-900/25 hover:text-ink-900',
        'dark:border-night-100/10 dark:bg-night-800 dark:text-night-400 dark:hover:border-night-100/25 dark:hover:text-night-100',
      )}
      aria-label={isDark ? '切换为亮色' : '切换为暗色'}
      title={isDark ? '切换为亮色' : '切换为暗色'}
    >
      {isDark ? <Sun size={16} strokeWidth={1.5} /> : <Moon size={16} strokeWidth={1.5} />}
    </button>
  )
}
