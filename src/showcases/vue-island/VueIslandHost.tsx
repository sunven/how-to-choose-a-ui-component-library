import { useEffect, useRef, useState } from 'react'
import type { ThemeMode } from '@/domain/themeMode'
import { useThemeMode } from '@/domain/useThemeMode'

export interface VueShowcaseController {
  dispose(): void
  /** Apply a Theme Mode change without remounting the app. */
  applyMode?(mode: ThemeMode): void
}

export type MountVueShowcase = (
  element: HTMLElement,
  mode: ThemeMode,
) => VueShowcaseController
export type VueShowcaseLoader = () => Promise<MountVueShowcase>

interface VueIslandHostProps {
  libraryName: string
  rootClassName: string
  load: VueShowcaseLoader
}

export function VueIslandHost({
  libraryName,
  rootClassName,
  load,
}: VueIslandHostProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const controllerRef = useRef<VueShowcaseController | null>(null)
  const modeRef = useRef<ThemeMode>('light')
  const errorRef = useRef<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [retryToken, setRetryToken] = useState(0)
  const mode = useThemeMode()

  useEffect(() => {
    modeRef.current = mode

    // A failed chunk load is retried on a Theme Mode change (same as before).
    if (errorRef.current !== null) {
      setRetryToken((token) => token + 1)
      return
    }
    controllerRef.current?.applyMode?.(mode)
  }, [mode])

  useEffect(() => {
    const element = hostRef.current
    setError(null)
    errorRef.current = null
    setLoading(true)
    if (!element) return

    let disposed = false
    let controller: VueShowcaseController | undefined

    void load()
      .then((mount) => {
        if (disposed) return
        controller = mount(element, modeRef.current)
        controllerRef.current = controller
        setLoading(false)
      })
      .catch((reason: unknown) => {
        if (!disposed) {
          const message =
            reason instanceof Error ? reason.message : '加载失败'
          errorRef.current = message
          setLoading(false)
          setError(message)
        }
      })

    return () => {
      disposed = true
      controller?.dispose()
      controllerRef.current = null
      element.replaceChildren()
    }
  }, [load, retryToken])

  return (
    <>
      {error ? (
        <div className="flex h-48 items-center justify-center text-sm text-red-600 dark:text-red-400">
          {libraryName} Showcase 加载失败：{error}
        </div>
      ) : loading ? (
        <div className="flex h-48 items-center justify-center text-sm text-slate-500 dark:text-slate-400">
          加载 {libraryName} Showcase…
        </div>
      ) : null}
      <div
        ref={hostRef}
        className={`${rootClassName} min-h-[12rem]${loading || error ? ' hidden' : ''}`}
      />
    </>
  )
}
