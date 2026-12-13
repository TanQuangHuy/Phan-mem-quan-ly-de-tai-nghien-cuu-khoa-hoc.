import { api } from '../../api/client'
import type { LoginResponse } from './types'

export async function login(username: string, password: string) {
  const response = await api.post<LoginResponse>('/auth/login', { username, password })
  return response.data
}
