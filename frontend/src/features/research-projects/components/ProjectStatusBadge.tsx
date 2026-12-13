import { PROJECT_STATUS_LABELS } from '../../../utils/labels'
import type { ProjectStatus } from '../types'

export default function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const tone =
    status === 'COMPLETED' || status === 'IN_PROGRESS' || status === 'CONTRACT_SIGNED' || status === 'SELECTION_APPROVED' || status === 'LIST_APPROVED'
      ? 'open-chip'
      : status === 'REJECTED' || status === 'LIQUIDATED_EARLY'
        ? 'danger-chip'
        : status === 'MODIFICATION_REQUESTED' || status === 'REVISION_REQUIRED' || status === 'CANCELLATION_REQUESTED'
          ? 'warn-chip'
          : ''
  return <span className={`type-chip ${tone}`}>{PROJECT_STATUS_LABELS[status] ?? status}</span>
}
