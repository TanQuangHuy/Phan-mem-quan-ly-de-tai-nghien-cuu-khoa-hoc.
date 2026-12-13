import { api } from '../../api/client'
import type { Department, DepartmentType } from './types'

export async function getDepartments(token: string) {
  const response = await api.get<Department[]>('/departments', {
    headers: { Authorization: `Bearer ${token}` },
  })
  return response.data
}

export async function saveDepartment(token: string, data: Department, editing: boolean) {
  const options = { headers: { Authorization: `Bearer ${token}` } }
  const response = editing
    ? await api.put<Department>(`/departments/${encodeURIComponent(data.code)}`, data, options)
    : await api.post<Department>('/departments', data, options)
  return response.data
}

export type DepartmentForm = { code: string; name: string; type: DepartmentType }
