import { api } from '../../api/client'
import type { ContractForm, ProjectContract } from './types'

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } })

export async function getContracts(token: string) {
  return (await api.get<ProjectContract[]>('/contracts', auth(token))).data
}

export async function saveContract(token: string, form: ContractForm, id?: number) {
  const res = id
    ? await api.put<ProjectContract>(`/contracts/${id}`, form, auth(token))
    : await api.post<ProjectContract>('/contracts', form, auth(token))
  return res.data
}

export async function signContract(token: string, id: number, signedDate?: string, note?: string) {
  return (await api.post<ProjectContract>(`/contracts/${id}/sign`, { signedDate: signedDate || null, note: note || null }, auth(token))).data
}

export async function cancelOverdueContract(token: string, id: number, reason: string) {
  return (await api.post<ProjectContract>(`/contracts/${id}/cancel-overdue`, { reason }, auth(token))).data
}

export async function liquidateContract(token: string, id: number, reason: string) {
  return (await api.post<ProjectContract>(`/contracts/${id}/liquidate`, { reason }, auth(token))).data
}
