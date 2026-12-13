export type NotificationItem = {
  id: string
  category: 'ACTION_REQUIRED' | 'WORKFLOW_QUEUE' | 'ACTIVITY'
  severity: 'INFO' | 'WARNING' | 'SUCCESS'
  title: string
  message: string
  projectId: number | null
  projectCode: string | null
  targetPage: string | null
  timestamp: string | null
}
