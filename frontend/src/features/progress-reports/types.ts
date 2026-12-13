export type ProgressFormType = 'BM09' | 'BM10'
export type ProgressStatus = 'SUBMITTED' | 'APPROVED' | 'REJECTED'

export type ProgressReport = {
  id: number
  projectId: number
  projectCode: string
  projectTitle: string
  reportDate: string
  formType: ProgressFormType
  createdBy: number
  createdByName: string
  implementedContent: string
  producedOutputs: string | null
  spentAmount: number
  selfAssessment: string | null
  details: Record<string, unknown> | null
  councilId: number | null
  meetingDate: string | null
  meetingLocation: string | null
  conclusion: string | null
  status: ProgressStatus
  createdAt: string
}

export type ProgressReportForm = {
  projectId: number
  reportDate: string
  formType: ProgressFormType
  implementedContent: string
  producedOutputs: string | null
  spentAmount: number
  selfAssessment: string | null
  details: Record<string, unknown> | null
  councilId: number | null
  meetingDate: string | null
  meetingLocation: string | null
  conclusion: string | null
}
