export type DocumentStatus = 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'SUPERSEDED'

export type FormCriterionItem = {
  ma: string
  ten: string
  nhom?: string
  dat_khong_dat?: boolean
  min?: number
  max?: number
}

export type FormCatalogEntry = {
  code: string
  fullCode: string
  name: string
  processStep: string | null
  storageLocation: string | null
  retentionYears: number | null
  criteria: FormCriterionItem[] | null
}

export type ProjectDocument = {
  id: number
  projectId: number
  projectCode: string
  projectTitle: string
  departmentCode: string
  formCode: string
  formName: string
  fileName: string | null
  fileSize: number | null
  contentType: string | null
  hasPhysicalFile: boolean
  uploadedBy: number
  uploadedByName: string
  version: number
  status: DocumentStatus
  previousVersionId: number | null
  content: Record<string, unknown> | null
  createdAt: string
}
