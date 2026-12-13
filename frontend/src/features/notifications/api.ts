import { api } from '../../api/client'
import type { NotificationItem } from './types'

export async function getNotifications(token: string) {
  return (await api.get<NotificationItem[]>('/notifications', { headers: { Authorization: `Bearer ${token}` } })).data
}
