import { useEffect, useState, type FormEvent } from 'react'
import axios from 'axios'
import { addProjectMember, getProjectMembers, removeProjectMember, updateProjectMember } from '../api'
import type { ProjectMember, ProjectMemberPayload, ProjectMemberRole } from '../types'
import { getUserDirectory } from '../../users/api'
import type { UserDirectoryItem } from '../../users/types'
import { formatCurrency, MEMBER_ROLE_LABELS } from '../../../utils/labels'
import type { ResearchProject } from '../../research-projects/types'
import { useActionDialog } from '../../../components/ActionDialog'

type Props = {
  token: string
  project: ResearchProject
  userId: number
  roles: string[]
}

const EDITABLE_BY_PI = new Set(['DRAFT', 'LIST_APPROVED', 'PRELIMINARY_SUBMITTED', 'SELECTION_APPROVED'])

export default function ProjectMembersPanel({ token, project, userId, roles }: Props) {
  const actionDialog = useActionDialog()
  const [members, setMembers] = useState<ProjectMember[]>([])
  const [directory, setDirectory] = useState<UserDirectoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editingMember, setEditingMember] = useState<ProjectMember | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState<ProjectMemberPayload>({
    userId: 0,
    memberRole: 'THANH_VIEN',
    taskDescription: '',
    workingDays: 0,
    workplaceAtTime: '',
    coefficient: 1,
    amount: 0,
  })

  const canEdit =
    !project.archived &&
    (roles.includes('QLKH') || (project.principalInvestigatorId === userId && EDITABLE_BY_PI.has(project.status)))

  async function reload() {
    setMembers(await getProjectMembers(token, project.id))
  }

  useEffect(() => {
    let active = true
    setLoading(true)
    Promise.all([getProjectMembers(token, project.id), getUserDirectory(token)])
      .then(([memberData, dirData]) => {
        if (active) {
          setMembers(memberData)
          setDirectory(dirData)
        }
      })
      .catch(() => {
        if (active) setError('Không tải được danh sách thành viên đề tài.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [token, project.id])

  function beginAdd() {
    const candidate = directory.find((u) => !members.some((m) => m.userId === u.id))
    setEditingMember(null)
    setForm({
      userId: candidate?.id ?? 0,
      memberRole: 'THANH_VIEN',
      taskDescription: '',
      workingDays: 10,
      workplaceAtTime: candidate?.workplace ?? '',
      coefficient: 1,
      amount: 0,
    })
    setShowAdd(true)
    setError('')
  }

  function beginEdit(m: ProjectMember) {
    setEditingMember(m)
    setForm({
      userId: m.userId,
      memberRole: m.memberRole,
      taskDescription: m.taskDescription ?? '',
      workingDays: m.workingDays,
      workplaceAtTime: m.workplaceAtTime ?? '',
      coefficient: m.coefficient ?? 1,
      amount: m.amount ?? 0,
    })
    setShowAdd(true)
    setError('')
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    try {
      if (editingMember) {
        await updateProjectMember(token, project.id, editingMember.id, form)
      } else {
        await addProjectMember(token, project.id, form)
      }
      await reload()
      setShowAdd(false)
      setEditingMember(null)
    } catch (cause) {
      if (axios.isAxiosError(cause) && cause.response?.data?.message) {
        setError(String(cause.response.data.message))
      } else {
        setError('Không lưu được thông tin thành viên đề tài.')
      }
    }
  }

  async function handleRemove(m: ProjectMember) {
    if (!(await actionDialog.confirm({
      title: 'Xóa thành viên đề tài',
      message: `Bạn có chắc muốn xóa ${m.fullName} khỏi danh sách thành viên đề tài?`,
      confirmLabel: 'Xóa thành viên',
      danger: true,
    }))) return
    setError('')
    try {
      await removeProjectMember(token, project.id, m.id)
      await reload()
    } catch (cause) {
      setError(
        axios.isAxiosError(cause) && cause.response?.data?.message
          ? String(cause.response.data.message)
          : 'Không xóa được thành viên.',
      )
    }
  }

  return (
    <div className="subpanel">
      <div className="subpanel-header">
        <strong>Thành viên tham gia đề tài ({members.length})</strong>
        {canEdit && (
          <button type="button" className="edit-button" onClick={beginAdd}>
            + Thêm thành viên
          </button>
        )}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {showAdd && (
        <form className="department-form compact-form" onSubmit={handleSubmit}>
          <div className="form-grid registration-form-grid">
            <label>
              Cán bộ / Sinh viên
              <select
                value={form.userId || ''}
                disabled={Boolean(editingMember)}
                onChange={(e) => {
                  const uid = Number(e.target.value)
                  const found = directory.find((d) => d.id === uid)
                  setForm({ ...form, userId: uid, workplaceAtTime: found?.workplace ?? form.workplaceAtTime })
                }}
                required
              >
                <option value="" disabled>Chọn nhân sự</option>
                {directory.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.fullName} ({u.username}){u.departmentCode ? ` · ${u.departmentCode}` : ''}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Vai trò trong đề tài
              <select
                value={form.memberRole}
                disabled={editingMember?.memberRole === 'CHU_NHIEM'}
                onChange={(e) => setForm({ ...form, memberRole: e.target.value as ProjectMemberRole })}
              >
                {editingMember?.memberRole === 'CHU_NHIEM' ? (
                  <option value="CHU_NHIEM">{MEMBER_ROLE_LABELS.CHU_NHIEM}</option>
                ) : (
                  (['THANH_VIEN_CHINH', 'THANH_VIEN', 'THU_KY_KHOA_HOC', 'GVHD'] as const).map((r) => (
                    <option key={r} value={r}>{MEMBER_ROLE_LABELS[r]}</option>
                  ))
                )}
              </select>
            </label>
            <label>
              Số ngày công (BM24)
              <input
                type="number"
                min="0"
                step="0.5"
                value={form.workingDays}
                onChange={(e) => setForm({ ...form, workingDays: Number(e.target.value) })}
                required
              />
            </label>
            <label>
              Hệ số quy đổi
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.coefficient ?? 0}
                onChange={(e) => setForm({ ...form, coefficient: Number(e.target.value) })}
              />
            </label>
            <label>
              Thành tiền dự toán (đ)
              <input
                type="number"
                min="0"
                step="1000"
                value={form.amount ?? 0}
                onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
              />
            </label>
            <label>
              Đơn vị công tác
              <input
                value={form.workplaceAtTime ?? ''}
                onChange={(e) => setForm({ ...form, workplaceAtTime: e.target.value })}
              />
            </label>
            <label className="wide-field">
              Nội dung công việc được giao
              <input
                value={form.taskDescription ?? ''}
                onChange={(e) => setForm({ ...form, taskDescription: e.target.value })}
                placeholder="Mô tả nhiệm vụ chuyên môn trong đề tài"
              />
            </label>
          </div>
          <div className="form-actions">
            <button type="button" className="cancel-button" onClick={() => setShowAdd(false)}>Hủy</button>
            <button type="submit">{editingMember ? 'Cập nhật' : 'Thêm vào đề tài'}</button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="muted">Đang tải danh sách thành viên…</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Họ và tên</th>
                <th>Vai trò đề tài</th>
                <th>Nhiệm vụ</th>
                <th>Ngày công</th>
                <th>Thành tiền</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id}>
                  <td>
                    <strong>{m.fullName}</strong>
                    <small className="table-subline">{m.degree ?? '—'} · {m.departmentCode ?? m.workplaceAtTime ?? '—'}</small>
                  </td>
                  <td><span className="type-chip">{MEMBER_ROLE_LABELS[m.memberRole] ?? m.memberRole}</span></td>
                  <td>{m.taskDescription || '—'}</td>
                  <td>{m.workingDays}</td>
                  <td>{formatCurrency(m.amount)}</td>
                  <td className="row-actions">
                    {canEdit && (
                      <>
                        <button type="button" className="edit-button" onClick={() => beginEdit(m)}>Sửa công</button>
                        {m.memberRole !== 'CHU_NHIEM' && (
                          <button type="button" className="edit-button" onClick={() => void handleRemove(m)}>Xóa</button>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {actionDialog.dialog}
    </div>
  )
}
