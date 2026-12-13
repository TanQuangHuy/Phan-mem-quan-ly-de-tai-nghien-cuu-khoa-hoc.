import { api } from '../../api/client'
import type { Decision, DecisionForm } from './types'

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } })

export async function getDecisions(token: string) {
  return (await api.get<Decision[]>('/decisions', auth(token))).data
}

export async function saveDecision(token: string, form: DecisionForm, id?: number) {
  const res = id
    ? await api.put<Decision>(`/decisions/${id}`, form, auth(token))
    : await api.post<Decision>('/decisions', form, auth(token))
  return res.data
}

export async function uploadDecisionFile(token: string, id: number, file: File) {
  const formData = new FormData()
  formData.append('file', file)
  return (
    await api.post<Decision>(`/decisions/${id}/file`, formData, {
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
    })
  ).data
}

export async function downloadDecisionFile(token: string, id: number, fileName: string) {
  const res = await api.get<Blob>(`/decisions/${id}/file`, {
    headers: { Authorization: `Bearer ${token}` },
    responseType: 'blob',
  })
  const url = URL.createObjectURL(res.data)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
