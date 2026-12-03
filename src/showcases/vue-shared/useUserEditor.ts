import { reactive, ref } from 'vue'
import type { UserSaveResult } from '@/domain/showcaseScenario'
import {
  emptyUserInput,
  type User,
  type UserFormErrors,
  type UserInput,
} from '@/domain/user'
import type { ShowcaseUsers } from './useShowcaseUsers'

/** Shared draft / errors / dialog plumbing for one Showcase user editor. */
export function useUserEditor(users: ShowcaseUsers) {
  const open = ref(false)
  const editing = ref<User | null>(null)
  const form = reactive<UserInput>(emptyUserInput())
  const errors = reactive<UserFormErrors>({})

  function clearErrors() {
    for (const key of Object.keys(errors)) {
      delete errors[key as keyof UserFormErrors]
    }
  }

  function openCreate() {
    editing.value = null
    Object.assign(form, emptyUserInput())
    clearErrors()
    open.value = true
  }

  function openEdit(user: User) {
    editing.value = user
    Object.assign(form, {
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      hireDate: user.hireDate,
      remark: user.remark,
    })
    clearErrors()
    open.value = true
  }

  function save(): UserSaveResult {
    const input: UserInput = {
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role,
      status: form.status,
      hireDate: form.hireDate ? String(form.hireDate).slice(0, 10) : '',
      remark: (form.remark ?? '').trim(),
    }
    const result = editing.value
      ? users.updateUser(editing.value.id, input)
      : users.createUser(input)
    clearErrors()
    if (!result.ok) {
      Object.assign(errors, result.errors)
    }
    return result
  }

  return { open, editing, form, errors, openCreate, openEdit, save, clearErrors }
}
