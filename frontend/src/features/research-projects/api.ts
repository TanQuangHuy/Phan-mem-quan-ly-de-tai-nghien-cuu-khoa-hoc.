import { api } from '../../api/client'
import type { ProjectDescriptionPayload, ProjectForm, ProjectHistoryEntry, ResearchProject } from './types'

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } })

export async function getProjects(token: string) {
  return (await api.get<ResearchProject[]>('/projects', auth(token))).data
}

export async function getProjectHistory(token: string, projectId: number) {
  return (await api.get<ProjectHistoryEntry[]>(`/projects/${projectId}/history`, auth(token))).data
}

export async function saveProject(token: string, form: ProjectForm, id?: number) {
  const response = id
    ? await api.put<ResearchProject>(`/projects/${id}`, form, auth(token))
    : await api.post<ResearchProject>('/projects', form, auth(token))
  return response.data
}

export async function submitProject(token: string, id: number) {
  return (await api.post<ResearchProject>(`/projects/${id}/submit`, {}, auth(token))).data
}

export async function returnProjectProposal(token: string, id: number, reason: string) {
  return (await api.post<ResearchProject>(`/projects/${id}/return-proposal`, { reason }, auth(token))).data
}

export async function screenProject(token: string, id: number, reason: string) {
  return (await api.post<ResearchProject>(`/projects/${id}/screen`, { reason }, auth(token))).data
}

export async function submitProjectDescription(token: string, id: number, payload: ProjectDescriptionPayload) {
  return (await api.post<ResearchProject>(`/projects/${id}/submit-description`, payload, auth(token))).data
}

export async function startProjectImplementation(token: string, id: number) {
  return (await api.post<ResearchProject>(`/projects/${id}/start-implementation`, {}, auth(token))).data
}

export async function requestProjectAcceptance(token: string, id: number, reason: string) {
  return (await api.post<ResearchProject>(`/projects/${id}/request-acceptance`, { reason }, auth(token))).data
}

export async function requireProjectRevision(token: string, id: number, reason: string) {
  return (await api.post<ResearchProject>(`/projects/${id}/require-revision`, { reason }, auth(token))).data
}

export async function confirmProjectHandover(token: string, id: number, completionCertificateNo: string, note: string) {
  return (await api.post<ResearchProject>(`/projects/${id}/confirm-handover`, { completionCertificateNo, note }, auth(token))).data
}

export async function settleProjectFinance(token: string, id: number, reason: string) {
  return (await api.post<ResearchProject>(`/projects/${id}/settle-finance`, { reason }, auth(token))).data
}

export async function archiveProject(token: string, id: number, reason: string) {
  return (await api.post<ResearchProject>(`/projects/${id}/archive`, { reason }, auth(token))).data
}
