export type ResearchType = 'CO_BAN' | 'UNG_DUNG' | 'TRIEN_KHAI'
export type AcceptanceGrade = 'EXCELLENT' | 'GOOD' | 'FAIR' | 'AVERAGE' | 'KHONG_DAT'
export type ProjectStatus =
  | 'DRAFT' | 'PROPOSED' | 'SCREENED' | 'LIST_APPROVED'
  | 'PRELIMINARY_SUBMITTED' | 'SELECTION_APPROVED' | 'CONTRACT_SIGNED'
  | 'IN_PROGRESS' | 'MODIFICATION_REQUESTED' | 'ACCEPTANCE_REQUESTED'
  | 'EVALUATED' | 'REVISION_REQUIRED' | 'LIQUIDATED' | 'COMPLETED'
  | 'REJECTED' | 'CANCELLATION_REQUESTED' | 'LIQUIDATED_EARLY'

export type ResearchProject = {
  id: number
  code: string
  title: string
  researchField: string
  researchType: ResearchType | null
  durationMonths: number
  proposedBudget: number
  assignedBudget?: number | null
  registrationPeriodId: number
  departmentCode: string
  principalInvestigatorId: number
  principalInvestigatorName?: string
  status: ProjectStatus
  urgency: string | null
  objectives: string | null
  mainContent: string | null
  expectedResults: string | null
  expectedImpact: string | null
  proposalDetails: Record<string, unknown> | null
  startDate?: string | null
  endDate?: string | null
  extensionMonths?: number
  submittedAt: string | null
  returnReason?: string | null
  rejectionReason?: string | null
  selectionAvgScore?: number | null
  acceptanceAvgScore?: number | null
  acceptanceGrade?: AcceptanceGrade | null
  acceptanceDate?: string | null
  completionCertificateNo?: string | null
  financiallySettled?: boolean
  financialSettlementDate?: string | null
  archived?: boolean
  archivedDate?: string | null
  createdAt: string | null
  updatedAt: string | null
}

export type ProjectForm = {
  title: string
  researchField: string
  researchType: ResearchType | null
  durationMonths: number
  proposedBudget: number
  registrationPeriodId: number
  departmentCode: string
  urgency: string | null
  objectives: string | null
  mainContent: string | null
  expectedResults: string | null
  expectedImpact: string | null
  proposalDetails: Record<string, unknown> | null
}

export type ProjectDescriptionPayload = {
  researchType: ResearchType
  durationMonths?: number
  proposedBudget?: number
  urgency?: string | null
  objectives?: string | null
  mainContent?: string | null
  expectedResults?: string | null
  expectedImpact?: string | null
  proposalDetails?: Record<string, unknown> | null
}

export type ProjectHistoryEntry = {
  id: number
  userId: number | null
  actorName: string
  action: string
  entityName: string
  entityId: string | null
  ipAddress: string | null
  details: Record<string, unknown> | null
  createdAt: string
}
