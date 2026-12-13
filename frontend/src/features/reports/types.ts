export type ReportOverview = {
  totalProjects: number
  inProgressProjects: number
  completedProjects: number
  settledProjects: number
  archivedProjects: number
  totalProposedBudget: number
  totalAssignedBudget: number
  totalAdvanceBudget: number
  totalSpentReported: number
  byStatus: Record<string, number>
  byDepartment: Record<string, number>
  byAcceptanceGrade: Record<string, number>
}

export type AuditLogEntry = {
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
