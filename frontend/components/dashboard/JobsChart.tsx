'use client'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const COLORS: Record<string, string> = {
  saved: '#94a3b8', applied: '#3b82f6', interview: '#f59e0b', offer: '#22c55e', rejected: '#ef4444',
}

export default function JobsChart({ data }: { data: { status: string }[] }) {
  if (!data.length) return (
    <div className="h-40 flex items-center justify-center text-sm text-slate-400">
      No job applications yet
    </div>
  )

  const counts = data.reduce<Record<string, number>>((acc, j) => {
    acc[j.status] = (acc[j.status] ?? 0) + 1
    return acc
  }, {})
  const chartData = Object.entries(counts).map(([status, count]) => ({ status, count }))

  return (
    <ResponsiveContainer width="100%" height={160}>
      <BarChart data={chartData} barSize={28}>
        <XAxis dataKey="status" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
        <Tooltip formatter={(v: number) => [v, 'Applications']} />
        <Bar dataKey="count" radius={[4, 4, 0, 0]}>
          {chartData.map(e => <Cell key={e.status} fill={COLORS[e.status] ?? '#94a3b8'} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}