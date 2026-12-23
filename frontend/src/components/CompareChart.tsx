import { Bar, BarChart, CartesianGrid, Legend, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { PlanMetrics } from '../api/types'

export const INDEPENDENT_COLOR = '#94a3b8'
export const INTEGRATED_COLOR = '#1d4ed8'

/** Independent planning against the integrated plan, one pair of bars per measure. */
export function CompareChart({ baseline, integrated }: { baseline: PlanMetrics; integrated: PlanMetrics }) {
  const data = [
    { name: 'Closures', Independent: baseline.closures, Integrated: integrated.closures },
    { name: 'Block hours', Independent: baseline.block_hours, Integrated: integrated.block_hours },
    { name: 'Trains affected', Independent: baseline.trains_affected, Integrated: integrated.trains_affected },
  ]
  return (
    <div className="chart" role="img" aria-label="Independent planning against the integrated plan">
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={data} margin={{ top: 28, right: 24, left: 0, bottom: 8 }} barGap={10} barCategoryGap="28%">
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 15, fill: '#334155', fontWeight: 600 }} axisLine={{ stroke: '#cbd5e1' }} tickLine={false} />
          <YAxis tick={{ fontSize: 14, fill: '#64748b' }} allowDecimals={false} axisLine={false} tickLine={false} />
          <Tooltip
            cursor={{ fill: 'rgba(29, 78, 216, 0.05)' }}
            contentStyle={{
              fontSize: 14,
              borderRadius: 12,
              border: '1px solid #e2e8f0',
              boxShadow: '0 12px 28px rgba(11, 47, 91, 0.14)',
              padding: '10px 14px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: 14, paddingTop: 10, fontWeight: 600 }} iconType="circle" />
          <Bar dataKey="Independent" fill={INDEPENDENT_COLOR} radius={[6, 6, 0, 0]} maxBarSize={54} isAnimationActive={false}>
            <LabelList dataKey="Independent" position="top" style={{ fontSize: 14, fontWeight: 700, fill: '#475569' }} />
          </Bar>
          <Bar dataKey="Integrated" fill={INTEGRATED_COLOR} radius={[6, 6, 0, 0]} maxBarSize={54} isAnimationActive={false}>
            <LabelList dataKey="Integrated" position="top" style={{ fontSize: 14, fontWeight: 700, fill: '#1d4ed8' }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
