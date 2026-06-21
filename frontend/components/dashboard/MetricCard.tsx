const COLOR_MAP = {
  green: 'text-green-600 bg-green-50',
  red:   'text-red-600   bg-red-50',
  blue:  'text-blue-600  bg-blue-50',
  gray:  'text-slate-500 bg-slate-50',
}

interface Props {
  label: string
  value: string
  sub?: string
  color?: keyof typeof COLOR_MAP
}

export default function MetricCard({ label, value, sub, color = 'gray' }: Props) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-1">
      <p className="text-xs text-slate-400 uppercase tracking-wide font-medium">{label}</p>
      <p className={`text-2xl font-bold px-2 py-0.5 rounded w-fit ${COLOR_MAP[color]}`}>{value}</p>
      {sub && <p className="text-xs text-slate-400">{sub}</p>}
    </div>
  )
}