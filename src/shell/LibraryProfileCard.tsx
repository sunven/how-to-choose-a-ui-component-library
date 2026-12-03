import { LIBRARY_PROFILE_SNAPSHOT_DATE, type LibraryProfile } from '@/domain/libraries'
import { formatStars, useGitHubStars } from '@/features/profile/useGitHubStars'
import { cn } from '@/lib/cn'

export function LibraryProfileCard({
  library,
  specimenNo,
}: {
  library: LibraryProfile
  specimenNo: number
}) {
  const { state, retry } = useGitHubStars(library.githubRepo, library.starsSnapshot)
  const snapshotDate = library.snapshotDate ?? LIBRARY_PROFILE_SNAPSHOT_DATE

  return (
    <aside className="ui-chooser-profile-panel">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-mono text-[11px] tabular-nums text-ink-500 dark:text-night-400">
          No. {String(specimenNo).padStart(2, '0')}
        </p>
        <nav className="flex flex-wrap gap-x-3 gap-y-1 text-[13px]" aria-label="组件库链接">
          <ProfileLink href={library.homepage}>官网</ProfileLink>
          <ProfileLink href={library.docs}>文档</ProfileLink>
          <ProfileLink href={`https://github.com/${library.githubRepo}`}>GitHub</ProfileLink>
        </nav>
      </div>
      <h2 className="mt-1 text-lg font-semibold text-ink-900 dark:text-night-100">
        {library.name}
      </h2>
      <p className="mt-1 text-[13px] leading-5 text-ink-600 dark:text-night-300">
        {library.tagline}
      </p>

      <div className="mt-4 border-y border-ink-900/10 py-3 dark:border-night-100/10">
        <p className="text-[11px] text-ink-500 dark:text-night-400">GitHub stars</p>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <span className="font-mono text-[24px] font-medium leading-none tabular-nums text-ink-900 dark:text-night-100">
            {formatStars(state.stars)}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-ink-500 dark:text-night-400">
            <span
              aria-hidden="true"
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                state.status === 'ready' && 'bg-status-live dark:bg-status-live-dark',
                state.status === 'loading' && 'bg-ink-300 dark:bg-night-400',
                state.status === 'error' && 'bg-status-warn dark:bg-status-warn-dark',
              )}
            />
            {state.status === 'ready' && '实时'}
            {state.status === 'loading' && '快照 · 同步中'}
            {state.status === 'error' && `快照 · ${snapshotDate}`}
          </span>
          {state.status === 'error' && (
            <button
              type="button"
              onClick={retry}
              className="ui-chooser-focus rounded-sm text-xs text-seal underline decoration-seal/40 underline-offset-2 transition-colors hover:decoration-seal dark:text-seal-dark dark:decoration-seal-dark/40 dark:hover:decoration-seal-dark"
            >
              重试
            </button>
          )}
        </div>
      </div>

      <dl className="mt-4 space-y-2 text-[13px] leading-5">
        <ProfileRow label="适用框架" value={library.frameworks} />
        <ProfileRow label="License" value={library.license} />
        <ProfileRow label="TypeScript" value={library.typescript} />
        <ProfileRow label="样式方案" value={library.styling} />
        <ProfileRow label="体积摘要" value={library.bundleSize} />
        <ProfileRow label="生态摘要" value={library.activity} />
      </dl>

      <p className="mt-4 border-t border-ink-900/10 pt-3 text-[11px] leading-[18px] text-ink-500 dark:border-night-100/10 dark:text-night-400">
        数据口径：GitHub stars 运行时获取，失败时使用 {snapshotDate}{' '}
        快照；其余字段为同日静态摘要。体积与生态描述非本站实测或评级，请通过上方官方文档与 GitHub
        核对最新信息。
      </p>
    </aside>
  )
}

function ProfileLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="ui-chooser-focus rounded-sm text-ink-600 underline decoration-ink-900/20 underline-offset-4 transition-colors hover:text-seal hover:decoration-seal dark:text-night-300 dark:decoration-night-100/20 dark:hover:text-seal-dark dark:hover:decoration-seal-dark"
    >
      {children}
    </a>
  )
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <dt className="w-24 shrink-0 text-ink-500 dark:text-night-400">{label}</dt>
      <dd className="min-w-0 flex-1 text-ink-800 dark:text-night-100">{value}</dd>
    </div>
  )
}
