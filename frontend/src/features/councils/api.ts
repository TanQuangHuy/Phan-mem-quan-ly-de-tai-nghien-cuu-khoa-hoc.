import { api } from '../../api/client'
import type { Council, CouncilForm, CouncilPosition, CouncilSummaryPayload } from './types'

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } })

export async function getCouncils(token: string) {
  return (await api.get<Council[]>('/councils', auth(token))).data
}

export async function saveCouncil(token: string, form: CouncilForm, id?: number) {
  const res = id
    ? await api.put<Council>(`/councils/${id}`, form, auth(token))
    : await api.post<Council>('/councils', form, auth(token))
  return res.data
}

export async function addCouncilAssignment(
  token: string,
  councilId: number,
  payload: { projectId: number; userId: number; position: CouncilPosition },
) {
  return (await api.post<Council>(`/councils/${councilId}/assignments`, payload, auth(token))).data
}

export async function removeCouncilAssignment(token: string, councilId: number, assignmentId: number) {
  return (await api.delete<Council>(`/councils/${councilId}/assignments/${assignmentId}`, auth(token))).data
}

export async function summarizeCouncilProject(
  token: string,
  councilId: number,
  projectId: number,
  payload: CouncilSummaryPayload,
) {
  return (await api.post<Council>(`/councils/${councilId}/projects/${projectId}/summarize`, payload, auth(token))).data
}
