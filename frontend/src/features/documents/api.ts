import { api } from '../../api/client'
import type { DocumentStatus, FormCatalogEntry, ProjectDocument } from './types'

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } })

export async function getFormCatalog(token: string) {
  return (await api.get<FormCatalogEntry[]>('/forms', auth(token))).data
}

export async function getProjectDocuments(token: string, projectId: number) {
  return (await api.get<ProjectDocument[]>(`/projects/${projectId}/documents`, auth(token))).data
}

export async function submitJsonDocument(
  token: string,
  projectId: number,
  formCode: string,
  content: Record<string, unknown>,
  draft = false,
) {
  return (await api.post<ProjectDocument>(`/projects/${projectId}/documents/json`, { formCode, content, draft }, auth(token))).data
}

export async function uploadProjectDocument(
  token: string,
  projectId: number,
  formCode: string,
  file: File,
  contentJson?: string,
) {
  const formData = new FormData()
  formData.append('formCode', formCode)
  formData.append('file', file)
  if (contentJson?.trim()) formData.append('contentJson', contentJson.trim())
  return (
    await api.post<ProjectDocument>(`/projects/${projectId}/documents/upload`, formData, {
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
    })
  ).data
}

export async function downloadProjectDocument(token: string, documentId: number, fallbackName: string) {
  const res = await api.get<Blob>(`/documents/${documentId}/download`, {
    headers: { Authorization: `Bearer ${token}` },
    responseType: 'blob',
  })
  const url = URL.createObjectURL(res.data)
  const link = document.createElement('a')
  link.href = url
  link.download = fallbackName
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export async function reviewProjectDocument(token: string, documentId: number, status: DocumentStatus, note: string) {
  return (await api.post<ProjectDocument>(`/documents/${documentId}/review`, { status, note }, auth(token))).data
}

export async function searchDocumentArchive(
  token: string,
  params: { projectCode?: string; formCode?: string; departmentCode?: string; academicYear?: string },
) {
  return (await api.get<ProjectDocument[]>('/documents/archive', { ...auth(token), params })).data
}
