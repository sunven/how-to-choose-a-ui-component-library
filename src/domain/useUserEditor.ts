import { useCallback, useState } from 'react'
import type { UserSaveResult } from './showcaseScenario'
import { withUserFieldValue, type UserFieldKey } from './showcaseSpec'
import {
  emptyUserInput,
  type User,
  type UserFormErrors,
  type UserInput,
} from './user'
import type { UsersController } from './useUsers'

/** Shared draft / errors / dialog plumbing for one Showcase user editor. */
export function useUserEditor(users: UsersController) {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<User | null>(null)
  const [draft, setDraft] = useState<UserInput>(emptyUserInput)
  const [errors, setErrors] = useState<UserFormErrors>({})

  const openCreate = useCallback(() => {
    setEditing(null)
    setDraft(emptyUserInput())
    setErrors({})
    setOpen(true)
  }, [])

  const openEdit = useCallback((user: User) => {
    setEditing(user)
    setDraft({
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      hireDate: user.hireDate,
      remark: user.remark,
    })
    setErrors({})
    setOpen(true)
  }, [])

  const close = useCallback(() => setOpen(false), [])

  const setField = useCallback((key: UserFieldKey, value: string) => {
    setDraft((current) => withUserFieldValue(current, key, value))
    setErrors((current) => (current[key] ? { ...current, [key]: undefined } : current))
  }, [])

  const save = useCallback((): UserSaveResult => {
    const input: UserInput = {
      name: draft.name.trim(),
      email: draft.email.trim(),
      role: draft.role,
      status: draft.status,
      hireDate: draft.hireDate ? String(draft.hireDate).slice(0, 10) : '',
      remark: (draft.remark ?? '').trim(),
    }
    const result = editing
      ? users.updateUser(editing.id, input)
      : users.createUser(input)
    if (!result.ok) {
      setErrors(result.errors)
      return result
    }
    setErrors({})
    return result
  }, [draft, editing, users])

  return {
    open,
    editing,
    draft,
    errors,
    openCreate,
    openEdit,
    close,
    setField,
    setDraft,
    save,
  }
}
