import type { ProjectStatus } from '../research-projects/types'

export type ProjectContract = {
  id: number
  contractNumber: string
  projectId: number
  projectCode: string
  projectTitle: string
  projectStatus: ProjectStatus | null
  principalInvestigatorId: number | null
  assignedBudget: number
  advanceRequested: boolean
  advanceAmount: number
  remainingBudget: number
  signingDeadline: string | null
  signedDate: string | null
  startDate: string | null
  endDate: string | null
  liquidated: boolean
  liquidationDate: string | null
  liquidationNote: string | null
  createdAt: string
}

export type ContractForm = {
  contractNumber: string
  projectId: number
  signingDeadline: string | null
  startDate: string | null
  endDate: string | null
  advanceRequested: boolean
  advanceAmount: number | null
}
