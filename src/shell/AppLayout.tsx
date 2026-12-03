import { Link, Outlet, useParams } from 'react-router-dom'
import {
  candidateLibraryCatalog,
  type ResolvedLibraryRoute,
} from '@/domain/libraries'
import { FrameworkSwitcher } from './FrameworkSwitcher'
import { LibrarySwitcher } from './LibrarySwitcher'
import { ThemeToggle } from './ThemeToggle'

function useResolvedLibraryRoute(): ResolvedLibraryRoute {
  const { framework, libraryId, segment } = useParams()

  if (framework !== undefined || libraryId !== undefined) {
    return candidateLibraryCatalog.resolveRoute({ kind: 'pair', framework, candidate: libraryId })
  }

  if (segment !== undefined) {
    return candidateLibraryCatalog.resolveRoute({ kind: 'single', segment })
  }

  return candidateLibraryCatalog.resolveRoute({ kind: 'root' })
}

export function AppLayout() {
  const route = useResolvedLibraryRoute()

  return (
    <div className="min-h-screen bg-paper-100 text-ink-900 dark:bg-night-900 dark:text-night-100">
      <header className="border-b border-ink-900/10 dark:border-night-100/10">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center justify-between gap-4">
            <Link to="/" className="ui-chooser-focus inline-flex items-center gap-2.5 rounded-sm">
              <span aria-hidden="true" className="h-2 w-2 rounded-[2px] bg-seal" />
              <span className="text-[15px] font-semibold">如何选择 UI 组件库</span>
            </Link>
            <ThemeToggle />
          </div>
          <div className="pb-6">
            <h1 className="text-[26px] font-medium leading-[1.3] sm:text-[28px]">
              用同一张用户表和表单，对比每个组件库的默认样子
            </h1>
            <p className="mt-2 max-w-[52rem] text-sm leading-6 text-ink-600 dark:text-night-300">
              用于视觉与交互初筛，不替代可访问性、性能与工程集成验证。建议流程：选框架 →
              体验至少 3 个库 → 形成 1–3 个候选。
            </p>
            <div className="mt-5 flex flex-col gap-4">
              <section>
                <p className="mb-2 text-xs text-ink-500 dark:text-night-400">框架</p>
                <FrameworkSwitcher current={route.framework.id} />
              </section>
              <section>
                <p className="mb-2 text-xs text-ink-500 dark:text-night-400">组件库</p>
                <LibrarySwitcher
                  framework={route.framework}
                  currentLibraryId={route.candidate.id}
                />
              </section>
            </div>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <Outlet context={route} />
      </main>
    </div>
  )
}
