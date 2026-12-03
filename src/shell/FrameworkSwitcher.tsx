import { NavLink } from 'react-router-dom'
import {
  candidateLibraryCatalog,
  type FrameworkId,
} from '@/domain/libraries'
import { targetLibraryForFramework } from '@/domain/frameworkMemory'
import { cn } from '@/lib/cn'

export function FrameworkSwitcher({ current }: { current: FrameworkId }) {
  return (
    <nav
      className="inline-flex items-center gap-0.5 rounded-[10px] border border-ink-900/10 bg-ink-900/5 p-0.5 dark:border-night-100/10 dark:bg-night-100/5"
      aria-label="框架切换"
    >
      {candidateLibraryCatalog.frameworks.map((framework) => {
        const target = targetLibraryForFramework(framework)
        return (
          <NavLink
            key={framework.id}
            to={target.path}
            className={cn(
              'ui-chooser-focus inline-flex h-7 items-center rounded-lg px-3.5 text-[13px] font-medium transition-colors',
              current === framework.id
                ? 'bg-ink-900 text-paper-50 dark:bg-night-100 dark:text-night-950'
                : 'text-ink-600 hover:text-ink-900 dark:text-night-300 dark:hover:text-night-100',
            )}
          >
            {framework.name}
          </NavLink>
        )
      })}
    </nav>
  )
}
