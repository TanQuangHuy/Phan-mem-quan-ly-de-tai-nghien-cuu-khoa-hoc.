import { useState } from 'react'
import { formatCurrency } from '../../../utils/labels'
import {
  allocateDefaultBm24Budget,
  sumBm24Budget,
  type Bm24BudgetItem,
} from '../bm24Budget'

type Props = {
  items: Bm24BudgetItem[]
  onChange: (nextItems: Bm24BudgetItem[], totalVnd: number) => void
  suggestedTotal?: number
}

export default function Bm24BudgetTableEditor({ items, onChange, suggestedTotal = 30000000 }: Props) {
  const [seedTotal, setSeedTotal] = useState<number>(suggestedTotal || sumBm24Budget(items) || 30000000)
  const total = sumBm24Budget(items)

  function updateRow(index: number, patch: Partial<Bm24BudgetItem>) {
    const next = items.map((row, idx) => (idx === index ? { ...row, ...patch } : row))
    onChange(next, sumBm24Budget(next))
  }

  function handleAutoAllocate() {
    const base = seedTotal > 0 ? seedTotal : 30000000
    const next = allocateDefaultBm24Budget(base)
    onChange(next, sumBm24Budget(next))
  }

  return (
    <div className="wide-field subpanel" style={{ marginTop: 6 }}>
      <div className="subpanel-header" style={{ flexWrap: 'wrap', gap: 8 }}>
        <div>
          <strong>Mục 19 (BM.24-QT.01-KHCN) — Bảng dự toán kinh phí chi tiết 10 khoản mục</strong>
          <small className="table-subline">
            Hệ thống tự động cộng tổng 10 khoản mục sang Tổng dự toán kinh phí đề tài (quy đổi song song đơn vị 1.000 đồng theo chuẩn BM.24).
          </small>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <input
            type="number"
            min={0}
            step={500000}
            value={seedTotal}
            onChange={(e) => setSeedTotal(Number(e.target.value))}
            style={{ width: 155, height: 34 }}
            aria-label="Tổng mức kinh phí muốn phân bổ mẫu"
          />
          <button type="button" className="edit-button" style={{ height: 34 }} onClick={handleAutoAllocate}>
            Tự phân bổ mẫu 10 khoản
          </button>
        </div>
      </div>

      <div className="table-wrap" style={{ marginTop: 8 }}>
        <table>
          <thead>
            <tr>
              <th style={{ width: 46 }}>TT</th>
              <th>Nội dung khoản chi (BM.24)</th>
              <th>Thuyết minh / Căn cứ tính</th>
              <th style={{ width: 165 }}>Kinh phí (VNĐ)</th>
              <th style={{ width: 115 }}>ĐVT: 1.000đ</th>
              <th style={{ width: 72 }}>Tỷ lệ</th>
            </tr>
          </thead>
          <tbody>
            {items.map((row, idx) => {
              const pct = total > 0 ? ((row.kinh_phi_vnd / total) * 100).toFixed(1) : '0.0'
              return (
                <tr key={row.stt}>
                  <td className="code-cell">{row.stt}</td>
                  <td><strong>{row.khoan_muc}</strong></td>
                  <td>
                    <input
                      value={row.dien_giai}
                      onChange={(e) => updateRow(idx, { dien_giai: e.target.value })}
                      placeholder="Diễn giải định mức chi..."
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      min={0}
                      step={10000}
                      value={row.kinh_phi_vnd}
                      onChange={(e) => updateRow(idx, { kinh_phi_vnd: Math.max(0, Number(e.target.value) || 0) })}
                    />
                  </td>
                  <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                    {Math.round(row.kinh_phi_vnd / 1000).toLocaleString('vi-VN')}
                  </td>
                  <td style={{ textAlign: 'right' }}>{pct}%</td>
                </tr>
              )
            })}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3} style={{ textAlign: 'right', fontWeight: 700 }}>
                TỔNG CỘNG DỰ TOÁN KINH PHÍ (10 KHOẢN MỤC):
              </td>
              <td style={{ fontWeight: 700 }}>{formatCurrency(total)}</td>
              <td style={{ textAlign: 'right', fontWeight: 700 }}>
                {Math.round(total / 1000).toLocaleString('vi-VN')}
              </td>
              <td style={{ textAlign: 'right', fontWeight: 700 }}>100%</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}
