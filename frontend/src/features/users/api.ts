import { api } from '../../api/client'
import type { UserAccount, UserDirectoryItem, UserForm } from './types'

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } })

export async function getUsers(token: string) {
  return (await api.get<UserAccount[]>('/users', auth(token))).data
}

export async function getUserDirectory(token: string) {
  return (await api.get<UserDirectoryItem[]>('/users/directory', auth(token))).data
}

export async function saveUser(token: string, form: UserForm, id?: number) {
  const { password, ...profile } = form
  const payload = id ? (password ? { ...profile, password } : profile) : { ...profile, password }
  const response = id
    ? await api.put<UserAccount>(`/users/${id}`, payload, auth(token))
    : await api.post<UserAccount>('/users', payload, auth(token))
  return response.data
}
