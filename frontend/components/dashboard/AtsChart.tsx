'use client'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'

export default function AtsChart({ data }: { data: { score: number | null; created_at: string }[] }) {
  if (!data.length) return (
    <div className="h-40 flex items-center justify-center text-sm text-slate-400">
      Run your first ATS check to see history
    </div>
  )

  const chartData = [...data].reverse().map((d, i) => ({
    name: `#${i + 1}`,
    score: d.score ?? 0,
    date: new Date(d.created_at).toLocaleDateString(),
  }))

  return (
    <ResponsiveContainer width="100%" height={160}>
      <LineChart data={chartData}>
        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
        <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
        <Tooltip formatter={(v: number) => [`${v}%`, 'Score']} labelFormatter={(_, p) => p?.[0]?.payload?.date ?? ''} />
        <ReferenceLine y={70} stroke="#22c55e" strokeDasharray="3 3" />
        <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  )
}