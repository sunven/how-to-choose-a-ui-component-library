import { useMemo, useState, type FormEvent } from 'react'
import { Theme } from '@astryxdesign/core/theme'
import { neutralTheme } from '@astryxdesign/theme-neutral/built'
import { AlertDialog } from '@astryxdesign/core/AlertDialog'
import { Badge } from '@astryxdesign/core/Badge'
import { Button } from '@astryxdesign/core/Button'
import { DateInput } from '@astryxdesign/core/DateInput'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { FormLayout } from '@astryxdesign/core/FormLayout'
import { LayerProvider } from '@astryxdesign/core/Layer'
import { Selector } from '@astryxdesign/core/Selector'
import { HStack, VStack } from '@astryxdesign/core/Stack'
import {
  Table,
  proportional,
  useTablePagination,
  useTableSelection,
  useTableSortable,
  type TableColumn,
} from '@astryxdesign/core/Table'
import { TextArea } from '@astryxdesign/core/TextArea'
import { TextInput } from '@astryxdesign/core/TextInput'
import { useToast } from '@astryxdesign/core/Toast'
import type { ISODateString } from '@astryxdesign/core/utils'
import '@astryxdesign/theme-neutral/fonts.css'
import '@astryxdesign/core/reset.css'
import '@astryxdesign/core/astryx.css'
import '@astryxdesign/theme-neutral/theme.css'
import './astryxBaseFix.css'
import {
  SHOWCASE_FILTERS,
  SHOWCASE_FILTER_OPTIONS,
  USER_FORM_FIELDS,
  USER_TABLE_COLUMNS,
  withUserFieldValue,
  type UserFieldKey,
} from '@/domain/showcaseSpec'
import {
  ROLE_LABELS,
  ROLE_OPTIONS,
  STATUS_LABELS,
  STATUS_OPTIONS,
  emptyUserInput,
  type User,
  type UserFormErrors,
  type UserInput,
} from '@/domain/user'
import type { UserFilters } from '@/domain/useUsers'
import { useThemeMode } from '@/domain/useThemeMode'
import type { ShowcaseProps } from '../types'

/**
 * Astryx Table 要求行类型满足 `Record<string, unknown>`；领域 `User` 是
 * interface，没有隐式索引签名，映射类型别名可以补上这一层。
 */
type UserRow = { [K in keyof User]: User[K] }

function AstryxShowcaseContent({ users }: ShowcaseProps) {
  const showToast = useToast()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<User | null>(null)
  const [draft, setDraft] = useState<UserInput>(emptyUserInput)
  const [errors, setErrors] = useState<UserFormErrors>({})
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null)

  const updateField = (key: UserFieldKey, value: string) => {
    setDraft((prev) => withUserFieldValue(prev, key, value))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const fieldStatus = (key: UserFieldKey) =>
    errors[key] ? { type: 'error' as const, message: errors[key] } : undefined

  const openCreate = () => {
    setEditing(null)
    setDraft(emptyUserInput())
    setErrors({})
    setOpen(true)
  }

  const openEdit = (user: User) => {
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
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const input: UserInput = {
      name: draft.name.trim(),
      email: draft.email.trim(),
      role: draft.role,
      status: draft.status,
      hireDate: draft.hireDate ? draft.hireDate.slice(0, 10) : '',
      remark: (draft.remark ?? '').trim(),
    }
    const result = editing
      ? users.updateUser(editing.id, input)
      : users.createUser(input)
    if (!result.ok) {
      setErrors(result.errors)
      showToast({
        body: Object.values(result.errors).find(Boolean) ?? '请检查表单',
        type: 'error',
      })
      return
    }
    showToast({ body: editing ? '已更新用户' : '已创建用户' })
    setOpen(false)
  }

  const columns = useMemo<TableColumn<UserRow>[]>(
    () => [
      ...USER_TABLE_COLUMNS.map((field) => {
        const column: TableColumn<UserRow> = {
          key: field.key,
          header: field.label,
          sortable: field.sortable,
          ...(field.key === 'email' ? { width: proportional(2) } : {}),
          renderCell: (user) => {
            if (field.key === 'role') return ROLE_LABELS[user.role]
            if (field.key === 'status') {
              return (
                <Badge
                  variant={user.status === 'active' ? 'success' : 'neutral'}
                  label={STATUS_LABELS[user.status]}
                />
              )
            }
            return user[field.key]
          },
        }
        return column
      }),
      {
        key: 'actions',
        header: '操作',
        renderCell: (user) => (
          <HStack gap={1}>
            <Button
              label="编辑"
              variant="ghost"
              size="sm"
              onClick={() => openEdit(user)}
            />
            <Button
              label="删除"
              variant="ghost"
              size="sm"
              onClick={() => setDeleteTarget(user)}
            />
          </HStack>
        ),
      },
    ],
    [users],
  )

  const sortPlugin = useTableSortable<UserRow, 'hireDate'>({
    sort:
      users.hireDateSort === 'none'
        ? []
        : [
            {
              sortKey: 'hireDate',
              direction:
                users.hireDateSort === 'asc' ? 'ascending' : 'descending',
            },
          ],
    onSortChange: (sort) => {
      const next = sort[0]
      users.setHireDateSort(
        next == null ? 'none' : next.direction === 'ascending' ? 'asc' : 'desc',
      )
    },
  })

  const selectionPlugin = useTableSelection<UserRow>({
    getIsItemSelected: (user) => users.selectedIds.includes(user.id),
    onSelectItem: ({ item, isSelected }) =>
      users.toggleSelect(item.id, isSelected),
    onSelectAll: ({ isAllSelected }) =>
      users.toggleSelectAllPage(isAllSelected),
    getIsAllSelected: () =>
      users.users.length > 0 &&
      users.users.every((user) => users.selectedIds.includes(user.id)),
    getIsIndeterminate: () => {
      const selectedOnPage = users.users.filter((user) =>
        users.selectedIds.includes(user.id),
      ).length
      return selectedOnPage > 0 && selectedOnPage < users.users.length
    },
    getRowLabel: (user) => user.name,
  })

  const paginationPlugin = useTablePagination<UserRow>({
    page: users.page,
    onPageChange: users.setPage,
    totalItems: users.total,
    pageSize: users.pageSize,
  })

  return (
    <VStack gap={4} width="100%">
      <HStack gap={2} wrap="wrap" hAlign="between" width="100%">
        <HStack gap={2} wrap="wrap">
          <TextInput
            label="搜索"
            isLabelHidden
            hasClear
            width={240}
            value={users.filters.keyword}
            onChange={users.setKeyword}
            placeholder={SHOWCASE_FILTERS.keywordPlaceholder}
          />
          <Selector
            label="角色筛选"
            isLabelHidden
            width={140}
            value={users.filters.role}
            onChange={(value) =>
              users.setRoleFilter((value ?? 'all') as UserFilters['role'])
            }
            options={SHOWCASE_FILTER_OPTIONS.role.map((option) => ({
              value: option.value,
              label: option.label,
            }))}
          />
          <Selector
            label="状态筛选"
            isLabelHidden
            width={140}
            value={users.filters.status}
            onChange={(value) =>
              users.setStatusFilter((value ?? 'all') as UserFilters['status'])
            }
            options={SHOWCASE_FILTER_OPTIONS.status.map((option) => ({
              value: option.value,
              label: option.label,
            }))}
          />
        </HStack>
        <Button label="新建用户" variant="primary" onClick={openCreate} />
      </HStack>

      <Table<UserRow>
        data={users.users}
        columns={columns}
        idKey="id"
        density="balanced"
        hasHover
        rowCount={users.total}
        plugins={{
          sort: sortPlugin,
          selection: selectionPlugin,
          pagination: paginationPlugin,
        }}
      />

      <Dialog
        isOpen={open}
        onOpenChange={(next) => {
          if (!next) setOpen(false)
        }}
        purpose="form"
        width={560}
      >
        <VStack gap={4}>
          <DialogHeader
            title={editing ? '编辑用户' : '新建用户'}
            onOpenChange={() => setOpen(false)}
          />
          <form onSubmit={submit} noValidate>
            <FormLayout>
              {USER_FORM_FIELDS.map((field) => {
                if (field.control === 'select') {
                  const options =
                    field.key === 'role' ? ROLE_OPTIONS : STATUS_OPTIONS
                  return (
                    <Selector
                      key={field.key}
                      label={field.label}
                      isRequired={Boolean(field.rules.required)}
                      placeholder={field.placeholder}
                      value={draft[field.key]}
                      onChange={(value) => updateField(field.key, value ?? '')}
                      options={options.map((option) => ({
                        value: option.value,
                        label: option.label,
                      }))}
                      status={fieldStatus(field.key)}
                    />
                  )
                }
                if (field.control === 'date') {
                  return (
                    <DateInput
                      key={field.key}
                      label={field.label}
                      placeholder={field.placeholder}
                      value={
                        draft.hireDate
                          ? (draft.hireDate as ISODateString)
                          : undefined
                      }
                      onChange={(value) => updateField(field.key, value ?? '')}
                      status={fieldStatus(field.key)}
                    />
                  )
                }
                if (field.control === 'textarea') {
                  return (
                    <TextArea
                      key={field.key}
                      label={field.label}
                      rows={3}
                      placeholder={field.placeholder}
                      value={draft[field.key]}
                      onChange={(value) => updateField(field.key, value)}
                      status={fieldStatus(field.key)}
                    />
                  )
                }
                return (
                  <TextInput
                    key={field.key}
                    label={field.label}
                    type={field.control === 'email' ? 'email' : 'text'}
                    isRequired={Boolean(field.rules.required)}
                    placeholder={field.placeholder}
                    value={draft[field.key]}
                    onChange={(value) => updateField(field.key, value)}
                    status={fieldStatus(field.key)}
                  />
                )
              })}
            </FormLayout>
            <HStack gap={2} hAlign="end" paddingBlockStart={4}>
              <Button label="取消" onClick={() => setOpen(false)} />
              <Button label="提交" variant="primary" type="submit" />
            </HStack>
          </form>
        </VStack>
      </Dialog>

      <AlertDialog
        isOpen={deleteTarget != null}
        onOpenChange={(next) => {
          if (!next) setDeleteTarget(null)
        }}
        title="确认删除该用户？"
        description={
          deleteTarget
            ? `将删除「${deleteTarget.name}」，该操作不可撤销。`
            : ''
        }
        actionLabel="删除"
        cancelLabel="取消"
        onAction={() => {
          if (deleteTarget) {
            users.deleteUser(deleteTarget.id)
            showToast({ body: '已删除' })
          }
          setDeleteTarget(null)
        }}
      />
    </VStack>
  )
}

export function AstryxShowcase({ users }: ShowcaseProps) {
  const mode = useThemeMode()

  return (
    <Theme theme={neutralTheme} mode={mode}>
      <LayerProvider>
        <AstryxShowcaseContent users={users} />
      </LayerProvider>
    </Theme>
  )
}
