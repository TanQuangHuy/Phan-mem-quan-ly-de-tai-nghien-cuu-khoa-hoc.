import type { AcceptanceGrade, ProjectStatus, ResearchType } from '../research-projects/types'
import type { ProjectLevel } from '../registration-periods/types'

export type PublicStats = {
  totalPublishedProjects: number
  completedProjects: number
  activeDepartments: number
  openRegistrationPeriods: number
}

export type PublicProjectItem = {
  id: number
  code: string
  title: string
  researchField: string
  researchType: ResearchType | null
  durationMonths: number
  departmentCode: string
  departmentName: string
  academicYear: string
  projectLevel: ProjectLevel
  principalInvestigatorName: string
  principalInvestigatorDegree: string | null
  status: ProjectStatus
  acceptanceGrade: AcceptanceGrade | null
  acceptanceDate: string | null
  urgency: string | null
  objectives: string | null
  mainContent: string | null
  expectedResults: string | null
  expectedImpact: string | null
  featured: boolean
}

export type PublicPeriodItem = {
  id: number
  name: string
  academicYear: string
  projectLevel: ProjectLevel
  startDate: string
  endDate: string
  description: string | null
}

export type PublicDepartmentItem = {
  code: string
  name: string
}

export type PublicShowcaseData = {
  stats: PublicStats
  featuredProjects: PublicProjectItem[]
  publishedProjects: PublicProjectItem[]
  openPeriods: PublicPeriodItem[]
  departments: PublicDepartmentItem[]
}
