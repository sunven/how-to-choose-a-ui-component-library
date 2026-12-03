import { execFileSync } from 'node:child_process'
import { expect, test } from 'vitest'

test('scoped Bootstrap/Bulma CSS matches the installed packages', () => {
  const run = () =>
    execFileSync(
      process.execPath,
      ['scripts/scope-vanilla-css.mjs', '--check'],
      { stdio: 'pipe' },
    )

  expect(run).not.toThrow()
})
