import { api } from '../../api/client'
import type { ProjectMember, ProjectMemberPayload } from './types'

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } })

export async function getProjectMembers(token: string, projectId: number) {
  return (await api.get<ProjectMember[]>(`/projects/${projectId}/members`, auth(token))).data
}

export async function addProjectMember(token: string, projectId: number, payload: ProjectMemberPayload) {
  return (await api.post<ProjectMember>(`/projects/${projectId}/members`, payload, auth(token))).data
}

export async function updateProjectMember(token: string, projectId: number, memberId: number, payload: ProjectMemberPayload) {
  return (await api.put<ProjectMember>(`/projects/${projectId}/members/${memberId}`, payload, auth(token))).data
}

export async function removeProjectMember(token: string, projectId: number, memberId: number) {
  await api.delete(`/projects/${projectId}/members/${memberId}`, auth(token))
}
