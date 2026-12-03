import { NavLink } from 'react-router-dom'
import {
  type CatalogFramework,
  type LibraryId,
} from '@/domain/libraries'
import { cn } from '@/lib/cn'

export function LibrarySwitcher({
  framework,
  currentLibraryId,
}: {
  framework: CatalogFramework
  currentLibraryId: LibraryId
}) {
  return (
    <nav className="flex flex-wrap gap-2" aria-label="组件库切换">
      {framework.candidates.map((candidate, index) => {
        const isCurrent = currentLibraryId === candidate.id
        return (
          <NavLink
            key={candidate.id}
            to={candidate.path}
            className={cn(
              'ui-chooser-focus inline-flex h-8 items-center gap-2 rounded-lg border px-3 text-[13px] font-medium transition-colors',
              isCurrent
                ? 'border-seal bg-seal text-white'
                : 'border-ink-900/10 bg-paper-0 text-ink-600 hover:border-ink-900/25 hover:text-ink-900 dark:border-night-100/10 dark:bg-night-800 dark:text-night-300 dark:hover:border-night-100/25 dark:hover:text-night-100',
            )}
          >
            <span
              className={cn(
                'font-mono text-[11px] tabular-nums',
                isCurrent ? 'text-white/70' : 'text-ink-500 dark:text-night-400',
              )}
            >
              {String(index + 1).padStart(2, '0')}
            </span>
            {candidate.profile.name}
          </NavLink>
        )
      })}
    </nav>
  )
}
